import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { CancelPolicyForm } from '../components/ui/CancelPolicyForm';
import { useInsurance } from '../hooks/useInsurance';

export function CancelPolicyFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    entries,
    cancelledPolicies,
    insurers,
    people,
    addCancelledPolicy,
    updateCancelledPolicy,
  } = useInsurance();

  const isEditing = Boolean(id);

  const existingPolicy = useMemo(() => {
    if (!isEditing) return null;
    return cancelledPolicies.find((c) => String(c.id) === String(id)) || null;
  }, [cancelledPolicies, id, isEditing]);

  const goBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/cancelled');
    }
  };

  if (isEditing && !existingPolicy) {
    return (
      <AppLayout title="Edit Cancel Policy" subtitle="Record not found">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4 max-w-lg mx-auto">
          <p className="text-sm text-slate-600">
            The requested cancelled policy record could not be found.
          </p>
          <button
            type="button"
            onClick={() => navigate('/cancelled')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B4696] text-white text-sm font-semibold hover:bg-[#072F6B]"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Cancel Policy
          </button>
        </div>
      </AppLayout>
    );
  }

  const handleSave = (payload) => {
    if (isEditing) {
      updateCancelledPolicy(existingPolicy.id, payload);
    } else {
      addCancelledPolicy(payload);
    }
    goBack();
  };

  return (
    <AppLayout
      title={isEditing ? 'Edit Cancel Policy' : 'Add Cancel Policy'}
      subtitle={
        isEditing
          ? `Updating cancelled policy ${existingPolicy.pol}`
          : 'Record a cancelled insurance policy'
      }
    >
      <div className="max-w-3xl">
        <CancelPolicyForm
          initialPolicy={existingPolicy}
          entries={entries}
          insurers={insurers}
          people={people}
          onSave={handleSave}
          onCancel={goBack}
        />
      </div>
    </AppLayout>
  );
}
