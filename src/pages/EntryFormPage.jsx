import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { InsuranceForm } from '../components/ui/InsuranceForm';
import { useInsurance } from '../hooks/useInsurance';

export function EntryFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    entries,
    insurers,
    insTypes,
    people,
    share,
    addEntry,
    updateEntry,
  } = useInsurance();

  const isEditing = Boolean(id);

  const existingEntry = useMemo(() => {
    if (!isEditing) return null;
    return entries.find((e) => String(e.id) === String(id)) || null;
  }, [entries, id, isEditing]);

  if (isEditing && !existingEntry) {
    return (
      <AppLayout title="Edit Entry" subtitle="Record not found">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4 max-w-lg mx-auto">
          <p className="text-sm text-slate-600">
            The requested insurance record could not be found. It may have been
            deleted.
          </p>
          <button
            type="button"
            onClick={() => navigate('/records')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B4696] text-white text-sm font-semibold hover:bg-[#072F6B]"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Records
          </button>
        </div>
      </AppLayout>
    );
  }

  const goBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  const handleSave = (payload) => {
    if (isEditing) {
      updateEntry(existingEntry.id, payload);
    } else {
      addEntry(payload);
    }
    goBack();
  };

  return (
    <AppLayout
      title={isEditing ? 'Edit Insurance Entry' : 'New Insurance Entry'}
      subtitle={
        isEditing
          ? `Updating policy ${existingEntry.pol}`
          : 'Enter policy details and commission figures'
      }
    >
      <div className="max-w-3xl">
        <InsuranceForm
          initialEntry={existingEntry}
          entries={entries}
          insurers={insurers}
          insTypes={insTypes}
          people={people}
          agentShare={share}
          onSave={handleSave}
          onCancel={goBack}
        />
      </div>
    </AppLayout>
  );
}
