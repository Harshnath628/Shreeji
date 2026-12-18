'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import {
  changePassword, normalisePhone, register,
  requireCustomer, signInCustomer, signOutCustomer,
} from '@/lib/customer'

/** Who is asking, for the session record. Useful when someone says their
 *  account was used from somewhere they have never been. */
async function who() {
  const h = await headers()
  return {
    ip: h.get('x-forwarded-for')?.split(',')[0]?.trim() || null,
    userAgent: h.get('user-agent') || null,
  }
}

/**
 * Where to go after signing in.
 *
 * Only a path on this site is ever honoured. An open redirect on a sign-in
 * form is how a phishing page gets to wear the shop's own address, so
 * anything that is not a plain internal path is thrown away.
 */
function safeNext(value) {
  const v = String(value || '')
  if (!v.startsWith('/') || v.startsWith('//')) return '/account'
  return v
}

export async function registerAction(_prev, formData) {
  const result = await register({
    name: formData.get('name'),
    phone: formData.get('phone'),
    email: formData.get('email'),
    password: formData.get('password'),
    ...(await who()),
  })
  if (result.error) return { error: result.error }
  redirect(safeNext(formData.get('next')))
}

export async function signInAction(_prev, formData) {
  const result = await signInCustomer({
    phone: formData.get('phone'),
    password: formData.get('password'),
    ...(await who()),
  })
  if (result.error) return { error: result.error }
  redirect(safeNext(formData.get('next')))
}

export async function signOutAction() {
  await signOutCustomer()
  redirect('/')
}

const Profile = z.object({
  name: z.string().trim().min(2, 'Please tell us your name.'),
  email: z.union([z.literal(''), z.string().email('That email does not look right.')])
    .transform(v => v.toLowerCase() || null),
})

export async function updateProfileAction(_prev, formData) {
  const customer = await requireCustomer()
  let input
  try {
    input = Profile.parse({ name: formData.get('name'), email: formData.get('email') })
  } catch (e) {
    return { error: e?.issues?.[0]?.message ?? 'Please check the details.' }
  }

  if (input.email) {
    const taken = await prisma.customer.findFirst({
      where: { email: input.email, NOT: { id: customer.id } },
      select: { id: true },
    })
    if (taken) return { error: 'That email address is already on another account.' }
  }

  await prisma.customer.update({ where: { id: customer.id }, data: input })
  revalidatePath('/account')
  return { ok: true }
}

export async function changePasswordAction(_prev, formData) {
  const customer = await requireCustomer()
  const result = await changePassword(customer.id, {
    current: formData.get('current'),
    next: formData.get('next'),
  })
  return result.error ? { error: result.error } : { ok: true }
}

// ----------------------------------------------------------------- addresses

const AddressInput = z.object({
  label: z.string().trim().max(30).optional().transform(v => v || null),
  fullName: z.string().trim().min(2, 'Please give a name for the parcel.'),
  phone: z.string().transform(normalisePhone)
    .pipe(z.string().regex(/^[6-9]\d{9}$/, 'Please give a 10-digit mobile number.')),
  addressLine1: z.string().trim().min(5, 'Please give the house and street.'),
  addressLine2: z.string().trim().max(120).optional().transform(v => v || null),
  landmark: z.string().trim().max(120).optional().transform(v => v || null),
  city: z.string().trim().min(2, 'Please give the city or town.'),
  state: z.string().trim().min(2, 'Please give the state.'),
  pincode: z.string().trim().regex(/^\d{6}$/, 'A PIN code is six digits.'),
})

export async function saveAddressAction(_prev, formData) {
  const customer = await requireCustomer()
  let input
  try {
    input = AddressInput.parse(Object.fromEntries(formData.entries()))
  } catch (e) {
    return { error: e?.issues?.[0]?.message ?? 'Please check the address.' }
  }

  const id = formData.get('id') || null
  const makeDefault = formData.get('isDefault') === 'on'

  await prisma.$transaction(async tx => {
    // The first address saved is the default whether or not the box was
    // ticked, because an address book of one with nothing marked is a
    // checkout that has to ask anyway.
    const existing = await tx.address.count({ where: { customerId: customer.id } })
    const isDefault = makeDefault || existing === 0

    if (isDefault) {
      await tx.address.updateMany({
        where: { customerId: customer.id },
        data: { isDefault: false },
      })
    }

    if (id) {
      // Scoped to the owner: an id in a form field is whatever the browser
      // sent, so it is never trusted to name a row on its own.
      await tx.address.updateMany({
        where: { id: String(id), customerId: customer.id },
        data: { ...input, isDefault },
      })
    } else {
      await tx.address.create({ data: { ...input, isDefault, customerId: customer.id } })
    }
  })

  revalidatePath('/account/addresses')
  return { ok: true }
}

export async function deleteAddressAction(formData) {
  const customer = await requireCustomer()
  const id = String(formData.get('id') || '')
  if (!id) return

  await prisma.address.deleteMany({ where: { id, customerId: customer.id } })

  // If the default went with it, promote whatever is left, so the checkout
  // still has something to offer.
  const remaining = await prisma.address.findFirst({
    where: { customerId: customer.id },
    orderBy: { createdAt: 'asc' },
    select: { id: true, isDefault: true },
  })
  if (remaining && !remaining.isDefault) {
    const anyDefault = await prisma.address.count({
      where: { customerId: customer.id, isDefault: true },
    })
    if (!anyDefault) {
      await prisma.address.update({ where: { id: remaining.id }, data: { isDefault: true } })
    }
  }

  revalidatePath('/account/addresses')
}
