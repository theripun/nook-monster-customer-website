"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Loader2, ArrowRight, CheckCircle, XCircle, FileText, Check, AlertTriangle, AlertCircle, X, Package, Tag, PackageOpen } from "lucide-react";
import { getAdminProductUpdateDetails } from "@/lib/api/admin-api";

function SectionCard({ title, icon: Icon, children }: any) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
        <Icon className="w-4 h-4" /> {title}
      </h3>
      <div className={`bg-indigo-950/50 p-6 relative transition-all duration-300 ${expanded ? 'h-auto' : 'h-[320px] overflow-hidden'}`}>
        <div className="space-y-6">
          {children}
        </div>
        {!expanded && (
          <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-indigo-950/50 to-transparent flex items-end justify-center pb-4">
            <button
              onClick={() => setExpanded(true)}
              className="text-white text-sm font-bold underline cursor-pointer hover:text-[#fff]"
            >
              Show more...
            </button>
          </div>
        )}
        {expanded && (
          <div className="mt-6 text-center">
            <button
              onClick={() => setExpanded(false)}
              className="text-white text-sm font-bold underline cursor-pointer hover:text-[#fff]"
            >
              Show less
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

interface UpdateDetailsModalProps {
  updateId: string | null;
  isOpen: boolean;
  onClose: () => void;
  onApprove: (id: string, payload: any) => Promise<void>;
  onReject: (id: string, payload: any) => Promise<void>;
}

function PreviewProduct({ data, changedFields = [] }: { data: any, changedFields?: string[] }) {
  if (!data) return <div className="text-white/50">No data available</div>;

  return (
    <pre className="text-[11px] leading-relaxed font-mono text-white overflow-x-auto">
      {JSON.stringify(data, null, 2)}
    </pre>
  )
}

export function UpdateDetailsModal({
  updateId,
  isOpen,
  onClose,
  onApprove,
  onReject
}: UpdateDetailsModalProps) {
  const [loading, setLoading] = useState(false);
  const [updateData, setUpdateData] = useState<any>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [isApproveModalOpen, setIsApproveModalOpen] = useState(false);
  const [reviewNote, setReviewNote] = useState("");
  const [makeActive, setMakeActive] = useState(true);

  useEffect(() => {
    if (isOpen && updateId) {
      fetchUpdateDetails();
    } else {
      setUpdateData(null);
      setIsRejectModalOpen(false);
      setIsApproveModalOpen(false);
      setRejectReason("");
      setReviewNote("");
      setMakeActive(true);
    }
  }, [isOpen, updateId]);

  const fetchUpdateDetails = async () => {
    setLoading(true);
    try {
      const res = await getAdminProductUpdateDetails(updateId!);
      if (res.success) {
        setUpdateData(res.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (actionFn: () => Promise<void>) => {
    setActionLoading(true);
    try {
      await actionFn();
      onClose();
      setIsRejectModalOpen(false);
      setIsApproveModalOpen(false);
    } catch (e) {
      console.error(e);
      alert("Action failed: " + (e as Error).message);
    } finally {
      setActionLoading(false);
    }
  };

  if (!isOpen) return null;

  const proposed = updateData?.proposed_product_snapshot;
  const current = updateData?.current_live_snapshot;

  // Dynamically compute changed fields
  const computeChangedFields = () => {
    if (!current || !proposed) return [];
    const differences: string[] = [];
    const ignoreKeys = ['updated_at', 'created_at', 'id'];

    const currentProd = current.product || {};
    const proposedProd = proposed.product || {};
    const prodKeys = new Set([...Object.keys(currentProd), ...Object.keys(proposedProd)]);

    for (let key of Array.from(prodKeys)) {
      if (ignoreKeys.includes(key)) continue;
      const cVal = currentProd[key];
      const pVal = proposedProd[key];
      // Special case for decimals which might be strings in DB
      if (String(cVal) !== String(pVal) && JSON.stringify(cVal) !== JSON.stringify(pVal)) {
        differences.push(`product.${key}`);
      }
    }

    const relations = ['media', 'options', 'variants', 'attributes', 'shipping'];
    for (let rel of relations) {
      if (JSON.stringify(current[rel]) !== JSON.stringify(proposed[rel])) {
        differences.push(rel);
      }
    }

    return differences;
  };

  const changedFields = computeChangedFields();

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent showCloseButton={false} className="sm:max-w-4xl md:max-w-5xl lg:max-w-6xl w-[95vw] bg-black text-white max-h-[90vh] overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:bg-white p-0 rounded-none border-none">
          <DialogHeader className="p-8 sticky top-[-1] bg-black backdrop-blur z-50 flex flex-row items-start justify-between">
            <div>
              <DialogTitle className="text-2xl font-bold flex items-center gap-3">
                <Package className="w-6 h-6 text-[#fff]" />
                Review Product Update
              </DialogTitle>
              <DialogDescription className="text-white mt-1">
                Product ID: <span className="font-semibold">{updateData?.update_request?.product_id}</span> • Update Request ID: <span className="font-semibold">{updateData?.update_request?.id || updateId}</span> • Submitted: <span className="font-semibold">{updateData?.update_request?.submitted_at ? new Date(updateData.update_request.submitted_at).toLocaleString() : 'N/A'}</span>
              </DialogDescription>
            </div>
            <button onClick={onClose} className="p-2 bg-transparent hover:bg-transparent rounded-full transition-colors text-white hover:text-white/80 cursor-pointer z-[100]">
              <XCircle className="w-6 h-6" />
            </button>
          </DialogHeader>

          {loading || !updateData ? (
            <div className="flex justify-center items-center h-60">
              <Loader2 className="w-8 h-8 text-white animate-spin" />
            </div>
          ) : !updateData.update_request ? (
            <div className="text-center p-8 text-white/50">Update request not found.</div>
          ) : (
            <div className="p-8 space-y-10">

              {/* Status & Review Section */}
              <div className="p-5 bg-indigo-950/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="text-xs text-white font-bold uppercase tracking-wider mb-1">Update Status</div>
                  <div className="text-lg font-bold text-[#fff] capitalize flex items-center gap-2">
                    {updateData.update_request.status.replace(/_/g, ' ')}
                  </div>
                </div>

                <div className="flex flex-col md:flex-row items-center gap-3">
                  {updateData.update_request.status === 'pending_review' && (
                    <>
                      <button
                        onClick={() => setIsApproveModalOpen(true)}
                        disabled={actionLoading}
                        className="w-full md:w-auto px-6 py-2 bg-white hover:bg-[#fff]/80 text-black font-bold rounded-full transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer border-none"
                      >
                        <CheckCircle className="w-5 h-5" /> Approve
                      </button>
                      <button
                        onClick={() => setIsRejectModalOpen(true)}
                        disabled={actionLoading}
                        className="w-full md:w-auto px-6 py-2 bg-rose-900 hover:bg-rose-800 text-white font-bold rounded-full transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer border-none"
                      >
                        <XCircle className="w-5 h-5" /> Reject
                      </button>
                    </>
                  )}
                </div>
              </div>

              {updateData.update_request?.seller_note && (
                <div className="p-5 bg-black border-2 border-white/5">
                  <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2 mb-4">
                    <FileText className="w-4 h-4" /> Seller Note
                  </h3>
                  <div className="text-sm text-white/80 whitespace-pre-wrap">{updateData.update_request.seller_note}</div>
                </div>
              )}

              {/* Diff View */}
              <div className="flex flex-col gap-4">
                <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2 mb-2">
                  <AlertCircle className="w-4 h-4" /> Product Changes Preview
                </h3>
                {changedFields.length === 0 && (
                  <div className="text-center py-4 text-white/50 bg-white/5 rounded-xl text-sm mb-4">
                    No identifiable fields changed.
                  </div>
                )}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Left: Live */}
                  <div className="rounded-3xl bg-[#0a0a0a] p-6 lg:p-8 flex flex-col gap-6">
                    <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
                      <div className="text-sm font-bold text-white/50 uppercase tracking-widest">Live Product</div>
                      <div className="px-3 py-1.5 bg-white/5 text-white/50 rounded-full text-[10px] font-bold uppercase tracking-wider">Current</div>
                    </div>
                    <PreviewProduct data={current} />
                  </div>
                  {/* Right: Proposed */}
                  <div className="rounded-3xl bg-[#0a0a0a] p-6 lg:p-8 flex flex-col gap-6">
                    <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
                      <div className="text-sm font-bold text-white uppercase tracking-widest">Proposed Update</div>
                      <div className="px-3 py-1.5 bg-white/10 text-white rounded-full text-[10px] font-bold uppercase tracking-wider">New</div>
                    </div>
                    <PreviewProduct data={proposed} changedFields={changedFields} />
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Reject Sub-modal */}
      <Dialog open={isRejectModalOpen} onOpenChange={setIsRejectModalOpen}>
        <DialogContent className="sm:max-w-md bg-black border-[3px] border-white/10 text-white rounded-3xl p-6">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-white/70" /> Reject Update
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-white/70 text-sm">
              Please provide a reason for rejecting these changes. The live product will remain unaffected.
            </p>
            <textarea
              className="w-full bg-white/5 border-[2px] border-white/10 rounded-xl p-4 text-white focus:outline-none focus:border-white/30 h-32 resize-none"
              placeholder="e.g., Images do not meet platform guidelines..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setIsRejectModalOpen(false)}
              className="flex-1 bg-transparent hover:bg-white/5 border-[2px] border-white/10 text-white py-3 rounded-xl font-bold transition-all"
            >
              Cancel
            </button>
            <button
              onClick={() => handleAction(() => onReject(updateId!, { rejection_reason: rejectReason }))}
              disabled={!rejectReason.trim() || actionLoading}
              className="flex-1 bg-white hover:bg-white/90 text-black py-3 rounded-xl font-bold disabled:opacity-50 flex items-center justify-center gap-2 transition-all"
            >
              {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Confirm Reject"}
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Approve Sub-modal */}
      <Dialog open={isApproveModalOpen} onOpenChange={setIsApproveModalOpen}>
        <DialogContent className="sm:max-w-md bg-black border-[3px] border-white/10 text-white rounded-3xl p-6">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <Check className="w-5 h-5" /> Approve Update
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-white/70 text-sm">
              Are you sure you want to approve this update? The live product will be immediately replaced with the proposed changes.
            </p>
            <textarea
              className="w-full bg-white/5 border-[2px] border-white/10 rounded-xl p-4 text-white focus:outline-none focus:border-white/30 h-24 resize-none"
              placeholder="Optional note for the seller..."
              value={reviewNote}
              onChange={(e) => setReviewNote(e.target.value)}
            />
            <div className="flex items-center gap-2 mt-4">
              <input
                type="checkbox"
                id="makeActiveUpdate"
                checked={makeActive}
                onChange={(e) => setMakeActive(e.target.checked)}
                className="w-4 h-4 rounded border-white/20 bg-white/5 checked:bg-white checked:text-black cursor-pointer"
              />
              <label htmlFor="makeActiveUpdate" className="text-sm font-semibold text-white/90 cursor-pointer">
                Make product active immediately
              </label>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setIsApproveModalOpen(false)}
              className="flex-1 bg-transparent hover:bg-white/5 border-[2px] border-white/10 text-white py-3 rounded-xl font-bold transition-all"
            >
              Cancel
            </button>
            <button
              onClick={() => handleAction(() => onApprove(updateId!, { review_note: reviewNote, make_active: makeActive }))}
              disabled={actionLoading}
              className="flex-1 bg-white hover:bg-white/90 text-black py-3 rounded-xl font-bold disabled:opacity-50 flex items-center justify-center gap-2 transition-all"
            >
              {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Confirm Approve"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
