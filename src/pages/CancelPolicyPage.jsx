import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Ban, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { WhatsAppIcon } from '../components/ui/WhatsAppIcon';
import { useInsurance } from '../hooks/useInsurance';
import { formatDateDMY } from '../utils/formatters';
import { buildCancelPolicyWhatsAppUrl } from '../utils/whatsapp';

export function CancelPolicyPage() {
  const navigate = useNavigate();
  const { cancelledPolicies, deleteCancelledPolicy } = useInsurance();
  const [query, setQuery] = useState('');
  const [confirmDeleteItem, setConfirmDeleteItem] = useState(null);

  const filteredList = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = cancelledPolicies.filter((item) => {
      if (!q) return true;
      const haystack = `${item.cname} ${item.phone} ${item.whatsapp || ''} ${item.pol} ${item.ins} ${item.broker}`.toLowerCase();
      return haystack.includes(q);
    });
    return [...list].sort((a, b) => {
      if (b.cancelDate !== a.cancelDate) {
        return b.cancelDate < a.cancelDate ? -1 : 1;
      }
      return Number(b.id) - Number(a.id);
    });
  }, [cancelledPolicies, query]);

  const headerActions = (
    <button
      type="button"
      onClick={() => navigate('/cancelled/add')}
      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 transition-colors shadow-xs"
    >
      <Plus className="w-4 h-4" />
      Add Cancel Policy
    </button>
  );

  return (
    <AppLayout
      title="Cancel Policy"
      subtitle="Dedicated list of cancelled insurance policies"
      actions={headerActions}
    >
      <div className="space-y-4">
        {/* Search + Mobile Add Button */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by customer name, phone, policy no., or broker..."
              aria-label="Search cancelled policies"
              className="w-full pl-10 pr-9 py-2.5 min-h-[44px] rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0B4696] focus:ring-2 focus:ring-blue-500/15"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => navigate('/cancelled/add')}
            className="lg:hidden inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Cancel Policy
          </button>
        </div>

        {/* Summary Count */}
        <div className="text-xs sm:text-sm text-slate-600 px-1">
          <strong className="text-slate-900">{filteredList.length}</strong>{' '}
          cancelled {filteredList.length === 1 ? 'policy' : 'policies'}
        </div>

        {filteredList.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
            <div className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <Ban className="w-5 h-5" />
            </div>
            <p className="text-sm font-medium text-slate-600">
              {query
                ? 'No cancelled policies match your search.'
                : 'No cancelled policies recorded yet.'}
            </p>
            {!query && (
              <button
                type="button"
                onClick={() => navigate('/cancelled/add')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700"
              >
                <Plus className="w-4 h-4" />
                Add Cancel Policy
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden lg:block bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      <th className="py-3.5 px-4">Cancel Date</th>
                      <th className="py-3.5 px-4">Customer</th>
                      <th className="py-3.5 px-4">Policy Number</th>
                      <th className="py-3.5 px-4">Issue Date</th>
                      <th className="py-3.5 px-4">Expired Date</th>
                      <th className="py-3.5 px-4">Insurance Company</th>
                      <th className="py-3.5 px-4">Insurance Broker</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {filteredList.map((item) => {
                      const whatsappUrl = buildCancelPolicyWhatsAppUrl(item);
                      return (
                      <tr key={item.id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap tabular-nums font-medium">
                          {formatDateDMY(item.cancelDate)}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-900">
                            {item.cname}
                          </div>
                          <div className="text-xs text-slate-500 tabular-nums">
                            {item.phone}
                          </div>
                          {item.whatsapp && (
                            <div className="inline-flex items-center gap-1 text-xs text-emerald-700 font-medium tabular-nums mt-0.5">
                              <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />
                              <span>{item.whatsapp}</span>
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 font-medium text-slate-900 whitespace-nowrap">
                          {item.pol}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap tabular-nums">
                          {formatDateDMY(item.issueDate)}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap tabular-nums">
                          {formatDateDMY(item.expiredDate)}
                        </td>
                        <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                          {item.ins}
                        </td>
                        <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                          {item.broker}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-1">
                            {whatsappUrl && (
                              <a
                                href={whatsappUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                title={`Chat on WhatsApp (${item.whatsapp || item.phone})`}
                                aria-label={`Chat on WhatsApp with ${item.cname}`}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold transition-colors mr-1"
                              >
                                <WhatsAppIcon className="w-4 h-4 shrink-0" />
                                <span>WhatsApp</span>
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                navigate(`/cancelled/edit/${item.id}`)
                              }
                              title="Edit Cancel Policy"
                              aria-label={`Edit cancelled policy ${item.pol}`}
                              className="p-2 rounded-lg text-slate-500 hover:text-[#0B4696] hover:bg-[#EAF1FA] transition-colors"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteItem(item)}
                              title="Delete Cancel Policy"
                              aria-label={`Delete cancelled policy ${item.pol}`}
                              className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile & Tablet Cards */}
            <div className="lg:hidden grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredList.map((item) => {
                const whatsappUrl = buildCancelPolicyWhatsAppUrl(item);
                return (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 text-sm uppercase truncate">
                        {item.cname}
                      </div>
                      <div className="text-xs text-slate-500 tabular-nums">
                        {item.phone}
                      </div>
                      {item.whatsapp && (
                        <div className="inline-flex items-center gap-1 text-xs text-emerald-700 font-medium tabular-nums mt-0.5">
                          <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />
                          <span>{item.whatsapp}</span>
                        </div>
                      )}
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 shrink-0">
                      Cancelled
                    </span>
                  </div>

                  <div className="space-y-1 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500">Cancel Date</span>
                      <span className="font-semibold text-slate-900 tabular-nums">
                        {formatDateDMY(item.cancelDate)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500">Policy Number</span>
                      <span className="font-semibold text-slate-900">
                        {item.pol}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500">Issue → Expired</span>
                      <span className="font-semibold text-slate-900 tabular-nums">
                        {formatDateDMY(item.issueDate)} →{' '}
                        {formatDateDMY(item.expiredDate)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500">Insurance Company</span>
                      <span className="font-semibold text-slate-900 truncate">
                        {item.ins}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500">Insurance Broker</span>
                      <span className="font-semibold text-slate-900 truncate">
                        {item.broker}
                      </span>
                    </div>
                  </div>

                  <div className="pt-1 flex flex-wrap items-center justify-end gap-2">
                    {whatsappUrl && (
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors"
                      >
                        <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />
                        <span>WhatsApp</span>
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => navigate(`/cancelled/edit/${item.id}`)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-50"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteItem(item)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(confirmDeleteItem)}
        title="Delete Cancelled Policy"
        message={
          confirmDeleteItem
            ? `Are you sure you want to delete cancelled policy ${confirmDeleteItem.pol} for ${confirmDeleteItem.cname}?`
            : ''
        }
        onCancel={() => setConfirmDeleteItem(null)}
        onConfirm={() => {
          if (confirmDeleteItem) {
            deleteCancelledPolicy(confirmDeleteItem.id);
          }
          setConfirmDeleteItem(null);
        }}
      />
    </AppLayout>
  );
}
