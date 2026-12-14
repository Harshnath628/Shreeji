import ShopDetailsForm from '@/components/admin/ShopDetailsForm'
import { RULE_FIELDS, SHOP_FIELDS, getShop } from '@/lib/shop'
import { getSettings } from '@/lib/checkout'

export const dynamic = 'force-dynamic'

export default async function Settings() {
  const [values, rules] = await Promise.all([getShop(), getSettings()])

  const missing = ['shop.legalName', 'shop.address', 'shop.phone', 'shop.email',
                   'shop.grievanceName', 'shop.grievanceEmail', 'shop.jurisdiction']
    .filter(k => !values[k])

  return (
    <>
      <h1 className="font-display text-[2rem] text-plum-800">Shop details</h1>
      <p className="mt-2 max-w-2xl text-[0.92rem] leading-relaxed text-muted">
        These appear on the shipping, returns, privacy and terms pages, in the footer, and on the
        contact page. They are empty until you fill them in, and the pages say so rather than
        showing something invented.
      </p>

      {missing.length > 0 && (
        <div className="mt-6 rounded-[1.3rem] border border-gold-500/50 bg-cream p-6">
          <p className="text-[0.92rem] font-medium text-plum-800">
            {missing.length} {missing.length === 1 ? 'detail is' : 'details are'} still needed before
            you start selling.
          </p>
          <ul className="mt-2 space-y-1">
            {missing.map(k => (
              <li key={k} className="text-[0.88rem] text-muted">{SHOP_FIELDS[k].label}</li>
            ))}
          </ul>
          <p className="mt-3 text-[0.86rem] leading-relaxed text-muted">
            Indian e-commerce rules require the legal name, the address, a working contact and a
            named grievance officer to be shown. A payment provider will check for them too.
          </p>
        </div>
      )}

      <ShopDetailsForm fields={SHOP_FIELDS} values={values} ruleFields={RULE_FIELDS} rules={rules} />
    </>
  )
}
