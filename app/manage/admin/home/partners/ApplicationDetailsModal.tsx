import React, { useState } from 'react';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter
} from "@/components/ui/dialog";
import { CheckCircle, XCircle, Store, MapPin, Building, CreditCard, Box, Truck, ShieldCheck, FileText, Image as ImageIcon } from "lucide-react";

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

export function ApplicationDetailsModal({
  application,
  isOpen,
  onClose,
  onApprove,
  onReject,
  onUpdateStoreStatus,
  onDeleteStore,
  onDeleteApplication
}: {
  application: any | null,
  isOpen: boolean,
  onClose: () => void,
  onApprove: (id: string, payload: any) => Promise<void>,
  onReject: (id: string, payload: any) => Promise<void>,
  onUpdateStoreStatus?: (storeId: string, status: string, reason?: string) => Promise<void>,
  onDeleteStore?: (storeId: string) => Promise<void>,
  onDeleteApplication?: (applicationId: string) => Promise<void>
}) {
  const [rejectReason, setRejectReason] = useState('');
  const [storeStatusReason, setStoreStatusReason] = useState('');
  const [isRejecting, setIsRejecting] = useState(false);
  const [isApproving, setIsApproving] = useState(false);
  const [isUpdatingStore, setIsUpdatingStore] = useState(false);
  const [isDeletingApp, setIsDeletingApp] = useState(false);
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [storeAction, setStoreAction] = useState<{ action: string, status: string } | null>(null);
  const [isDeleteAppModalOpen, setIsDeleteAppModalOpen] = useState(false);

  if (!application) return null;

  const handleApprove = async () => {
    setIsApproving(true);
    try {
      await onApprove(application.id, { review_note: "Approved by Admin", commission_rate: 10, allow_platform_shipping: true, allow_partner_shipping: true });
      onClose();
    } catch (e) {
      console.error(e);
      alert("Failed to approve");
    } finally {
      setIsApproving(false);
    }
  };

  const handleReject = async () => {
    if (!rejectReason) {
      alert("Please provide a reason for rejection");
      return;
    }
    setIsRejecting(true);
    try {
      await onReject(application.id, { rejection_reason: rejectReason, rejection_code: "admin_decision" });
      setRejectReason('');
      setIsRejectModalOpen(false);
      onClose();
    } catch (e) {
      console.error(e);
      alert("Failed to reject");
    } finally {
      setIsRejecting(false);
    }
  };

  const handleStoreActionConfirm = async () => {
    if (!storeAction || !application.store?.id) return;

    setIsUpdatingStore(true);
    try {
      if (storeAction.action === 'delete') {
        if (onDeleteStore) await onDeleteStore(application.store.id);
      } else {
        if (onUpdateStoreStatus) await onUpdateStoreStatus(application.store.id, storeAction.status, storeStatusReason);
      }
      setStoreAction(null);
      setStoreStatusReason('');
      onClose(); // Optional: close modal or just let the parent refresh and keep it open
    } catch (e) {
      console.error(e);
      alert(`Failed to ${storeAction.action} store`);
    } finally {
      setIsUpdatingStore(false);
    }
  };

  const handleDeleteAppConfirm = async () => {
    if (!onDeleteApplication) return;
    setIsDeletingApp(true);
    try {
      await onDeleteApplication(application.id);
      setIsDeleteAppModalOpen(false);
    } catch (e) {
      console.error(e);
      alert("Failed to delete application");
    } finally {
      setIsDeletingApp(false);
    }
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent showCloseButton={false} className="sm:max-w-4xl md:max-w-5xl lg:max-w-6xl w-[95vw] bg-black text-white max-h-[90vh] overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:bg-white p-0 rounded-none border-none">
          <DialogHeader className="p-8 sticky top-[-1] bg-black backdrop-blur z-50 flex flex-row items-start justify-between">
            <div>
              <DialogTitle className="text-2xl font-bold flex items-center gap-3">
                <Store className="w-6 h-6 text-[#fff]" />
                {application.business_profile?.business_name || application.store_basics?.store_name || "Application Details"}
              </DialogTitle>
              <DialogDescription className="text-white mt-1">
                Application ID: <span className="font-semibold">{application.id}</span> • Submitted: <span className="font-semibold">{new Date(application.submitted_at || application.created_at).toLocaleString()}</span>
              </DialogDescription>
            </div>
            <button onClick={onClose} className="p-2 bg-transparent hover:bg-transparent rounded-full transition-colors text-white hover:text-white/80 cursor-pointer z-[100]">
              <XCircle className="w-6 h-6" />
            </button>
          </DialogHeader>

          <div className="p-8 space-y-10">

            {/* Status & Review Section */}
            <div className="p-5 bg-indigo-950/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="text-xs text-white font-bold uppercase tracking-wider mb-1">Current Status</div>
                <div className="text-lg font-bold text-[#fff] capitalize flex items-center gap-2">
                  {application.application_status.replace('_', ' ')}
                  {application.store && (
                    <span className="text-xs px-2 py-1 bg-white/10 text-white rounded-full ml-2">
                      Store: {application.store.status}
                    </span>
                  )}
                </div>
                {application.admin_review_note && (
                  <div className="text-sm mt-2 text-white font-medium">
                    Admin Note: {application.admin_review_note}
                    {application.reviewer_name && <span className="text-white/50 ml-1">(by {application.reviewer_name})</span>}
                  </div>
                )}
                {application.rejection_reason && (
                  <div className="text-sm mt-2 text-rose-500 font-bold">Rejection Reason: {application.rejection_reason}</div>
                )}
              </div>

              <div className="flex flex-col md:flex-row items-center gap-3">
                {application.application_status === 'new_application' && (
                  <>
                    <button
                      onClick={handleApprove}
                      disabled={isApproving || isRejecting}
                      className="w-full md:w-auto px-8 py-2 bg-white hover:bg-[#fff]/80 text-black font-bold rounded-full transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer border-none"
                    >
                      <CheckCircle className="w-5 h-5" /> Approve
                    </button>
                    <button
                      onClick={() => setIsRejectModalOpen(true)}
                      disabled={isApproving || isRejecting}
                      className="w-full md:w-auto px-8 py-2 bg-rose-900 hover:bg-rose-800 text-white font-bold rounded-full transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer border-none"
                    >
                      <XCircle className="w-5 h-5" /> Reject
                    </button>
                  </>
                )}

                <button
                  onClick={() => setIsDeleteAppModalOpen(true)}
                  className="w-full md:w-auto px-6 py-2 bg-white hover:bg-white/80 text-black font-bold rounded-full transition-colors flex items-center justify-center gap-2 cursor-pointer border-none"
                >
                  Delete Partner Profile
                </button>
              </div>
            </div>

            {application.application_status === 'approved' && application.store && (
              <div className="p-5 bg-black border-2 border-white/5 flex flex-col gap-4">
                <div className="text-xs text-white font-bold uppercase tracking-wider">Store Management Actions</div>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => setStoreAction({ action: 'suspend', status: 'suspended' })}
                    disabled={isUpdatingStore || application.store.status === 'suspended'}
                    className="px-6 py-2 bg-white hover:bg-white/80 text-black font-bold rounded-full transition-colors disabled:opacity-50 cursor-pointer border-none"
                  >
                    Suspend Store
                  </button>
                  <button
                    onClick={() => setStoreAction({ action: 'ban', status: 'banned' })}
                    disabled={isUpdatingStore || application.store.status === 'banned'}
                    className="px-6 py-2 bg-white hover:bg-white/80 text-black font-bold rounded-full transition-colors disabled:opacity-50 cursor-pointer border-none"
                  >
                    Ban Store
                  </button>
                  <button
                    onClick={() => setStoreAction({ action: 'pause', status: 'paused' })}
                    disabled={isUpdatingStore || application.store.status === 'paused'}
                    className="px-6 py-2 bg-white hover:bg-white/80 text-black font-bold rounded-full transition-colors disabled:opacity-50 cursor-pointer border-none"
                  >
                    Pause Store
                  </button>
                  <button
                    onClick={() => setStoreAction({ action: 'resume', status: 'active' })}
                    disabled={isUpdatingStore || application.store.status === 'active'}
                    className="px-6 py-2 bg-white hover:bg-white/80 text-black font-bold rounded-full transition-colors disabled:opacity-50 cursor-pointer border-none"
                  >
                    Resume Store
                  </button>
                  <button
                    onClick={() => setStoreAction({ action: 'delete', status: 'deleted' })}
                    disabled={isUpdatingStore || application.store.status === 'deleted'}
                    className="px-6 py-2 bg-white hover:bg-white/80 text-black font-bold rounded-full transition-colors disabled:opacity-50 cursor-pointer border-none"
                  >
                    Delete Store
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

              {/* Store Basics */}
              <SectionCard title="Store Basics & Location" icon={Store}>
                <div className="flex items-center gap-4">
                  {application.store_basics?.store_logo_url ? (
                    <img src={application.store_basics.store_logo_url} alt="Logo" className="w-16 h-16 object-cover" />
                  ) : (
                    <div className="w-16 h-16 bg-neutral-800 flex items-center justify-center"><ImageIcon className="w-6 h-6 text-white" /></div>
                  )}
                  <div>
                    <div className="text-lg font-bold">{application.store_basics?.store_name}</div>
                    <div className="font-bold text-[#fff]">@{application.store_basics?.store_handle}</div>
                  </div>
                </div>
                {application.store_basics?.store_banner_url && (
                  <div>
                    <div className="text-xs text-white font-bold mb-1 uppercase">Store Banner</div>
                    <img src={application.store_basics.store_banner_url} alt="Banner" className="w-full h-24 object-cover" />
                  </div>
                )}
                <div>
                  <div className="text-xs text-white font-bold mb-1 uppercase">Description</div>
                  <div className="text-sm text-white font-bold">{application.store_basics?.store_description}</div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs text-white font-bold mb-1 uppercase">Verified Purchased</div>
                    <div className="text-sm font-bold">{application.store_basics?.verified_purchased ? "Yes" : "No"}</div>
                  </div>
                  <div>
                    <div className="text-xs text-white font-bold mb-1 uppercase">Location</div>
                    <div className="text-sm text-white font-bold">{application.location?.city}, {application.location?.state}, {application.location?.country} - {application.location?.pincode}</div>
                  </div>
                </div>
              </SectionCard>

              {/* Business Profile */}
              <SectionCard title="Business Profile" icon={Building}>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs text-white font-bold mb-1 uppercase">Business Name</div>
                    <div className="font-bold text-sm">{application.business_profile?.business_name}</div>
                  </div>
                  <div>
                    <div className="text-xs text-white font-bold mb-1 uppercase">Profile Type</div>
                    <div className="font-bold text-sm capitalize">{application.business_profile?.profile_type?.replace(/_/g, ' ')}</div>
                  </div>
                </div>
                <div>
                  <div className="text-xs text-white font-bold mb-1 uppercase">Business Description</div>
                  <div className="text-sm text-white font-bold">{application.business_profile?.business_description}</div>
                </div>
                <div>
                  <div className="text-xs text-white font-bold mb-1 uppercase">Mostly Sells</div>
                  <div className="text-sm text-white font-bold">{application.business_profile?.mostly_sells_description}</div>
                </div>
                <div>
                  <div className="text-xs text-white font-bold mb-1 uppercase">Categories</div>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {application.categories?.selected_categories?.map((cat: string) => (
                      <span key={cat} className="px-3 py-1 bg-[#fff] text-black font-bold capitalize">
                        {cat}
                      </span>
                    ))}
                    {application.categories?.other_category_description && (
                      <span className="px-3 py-1 bg-neutral-800 text-white font-bold">
                        {application.categories.other_category_description}
                      </span>
                    )}
                  </div>
                </div>
              </SectionCard>

              {/* KYC & Verification */}
              <SectionCard title="Verification & KYC" icon={ShieldCheck}>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs text-white font-bold mb-1 uppercase">Registered Business Name</div>
                    <div className="font-bold text-sm">{application.verification_and_kyc?.registered_business_name || "N/A"}</div>
                  </div>
                  <div>
                    <div className="text-xs text-white font-bold mb-1 uppercase">Registered Address</div>
                    <div className="font-bold text-sm">{application.verification_and_kyc?.registered_business_address || "N/A"}</div>
                  </div>
                  <div>
                    <div className="text-xs text-white font-bold mb-1 uppercase">GST Number</div>
                    <div className="font-bold text-sm">{application.verification_and_kyc?.gst_number || "N/A"} <span className="text-xs ml-1">({application.verification_and_kyc?.gst_optional ? 'Optional' : 'Required'})</span></div>
                  </div>
                  <div>
                    <div className="text-xs text-white font-bold mb-1 uppercase">Tax ID Type</div>
                    <div className="font-bold text-sm uppercase">{application.verification_and_kyc?.tax_id_type || "N/A"}</div>
                  </div>
                  <div>
                    <div className="text-xs text-white font-bold mb-1 uppercase">PAN Number</div>
                    <div className="font-bold text-sm">{application.verification_and_kyc?.pan_number}</div>
                  </div>
                </div>
                <div className="pt-2 flex flex-wrap gap-3">
                  {application.verification_and_kyc?.address_proof_url && (
                    <a href={application.verification_and_kyc.address_proof_url} target="_blank" className="flex items-center gap-1 text-xs bg-white hover:bg-white/80 text-black px-3 py-2 font-bold transition-colors"><FileText className="w-4 h-4" /> Address Proof</a>
                  )}
                  {application.verification_and_kyc?.pan_original_copy_url && (
                    <a href={application.verification_and_kyc.pan_original_copy_url} target="_blank" className="flex items-center gap-1 text-xs bg-white hover:bg-white/80 text-black px-3 py-2 font-bold transition-colors"><FileText className="w-4 h-4" /> PAN Card</a>
                  )}
                  {application.verification_and_kyc?.store_or_business_proof_url && (
                    <a href={application.verification_and_kyc.store_or_business_proof_url} target="_blank" className="flex items-center gap-1 text-xs bg-white hover:bg-white/80 text-black px-3 py-2 font-bold transition-colors"><FileText className="w-4 h-4" /> Business Proof</a>
                  )}
                </div>
              </SectionCard>

              {/* Bank Details */}
              <SectionCard title="Bank Details" icon={CreditCard}>
                <div>
                  <div className="text-xs text-white font-bold mb-1 uppercase">Account Holder Name</div>
                  <div className="font-bold text-sm">{application.bank_details?.account_holder_name}</div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs text-white font-bold mb-1 uppercase">Bank Name</div>
                    <div className="font-bold text-sm">{application.bank_details?.bank_name}</div>
                  </div>
                  <div>
                    <div className="text-xs text-white font-bold mb-1 uppercase">Branch Name</div>
                    <div className="font-bold text-sm">{application.bank_details?.branch_name || "N/A"}</div>
                  </div>
                  <div>
                    <div className="text-xs text-white font-bold mb-1 uppercase">Account Number</div>
                    <div className="font-bold text-sm">{application.bank_details?.account_number}</div>
                  </div>
                  <div>
                    <div className="text-xs text-white font-bold mb-1 uppercase">IFSC Code</div>
                    <div className="font-bold text-sm">{application.bank_details?.ifsc_code}</div>
                  </div>
                  <div>
                    <div className="text-xs text-white font-bold mb-1 uppercase">UPI ID</div>
                    <div className="font-bold text-sm">{application.bank_details?.upi_id || "N/A"}</div>
                  </div>
                </div>
                <div className="pt-2">
                  {application.bank_details?.bank_proof_url ? (
                    <a href={application.bank_details.bank_proof_url} target="_blank" className="inline-flex items-center gap-1 text-xs bg-white hover:bg-white/80 text-black px-3 py-2 font-bold transition-colors">
                      <FileText className="w-4 h-4" /> Bank Proof ({application.bank_details.bank_proof_type?.replace('_', ' ')})
                    </a>
                  ) : (
                    <span className="text-xs font-bold text-rose-500">No bank proof provided</span>
                  )}
                </div>
              </SectionCard>

              {/* Contact & Pickup Details */}
              <SectionCard title="Contact & Logistics" icon={MapPin}>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs text-white font-bold mb-1 uppercase">Contact Person Name</div>
                    <div className="font-bold text-sm">{application.contact_and_pickup_details?.contact_person_name}</div>
                  </div>
                  <div>
                    <div className="text-xs text-white font-bold mb-1 uppercase">Email ID</div>
                    <div className="font-bold text-sm">{application.contact_and_pickup_details?.email_id}</div>
                  </div>
                  <div>
                    <div className="text-xs text-white font-bold mb-1 uppercase">WhatsApp Number</div>
                    <div className="font-bold text-sm">{application.contact_and_pickup_details?.whatsapp_number}</div>
                  </div>
                  <div>
                    <div className="text-xs text-white font-bold mb-1 uppercase">Preferred Courier</div>
                    <div className="font-bold text-sm capitalize">{application.contact_and_pickup_details?.preferred_courier}</div>
                  </div>
                </div>

                <div className="bg-white p-4">
                  <div className="text-xs font-bold text-[#000] mb-2 uppercase">Pickup Address</div>
                  <div className="text-sm text-black font-bold">
                    {application.contact_and_pickup_details?.pickup_address?.address_line_1}
                    {application.contact_and_pickup_details?.pickup_address?.address_line_2 && <>, {application.contact_and_pickup_details?.pickup_address?.address_line_2}</>}
                    <br />
                    {application.contact_and_pickup_details?.pickup_address?.city}, {application.contact_and_pickup_details?.pickup_address?.state}, {application.contact_and_pickup_details?.pickup_address?.country} - {application.contact_and_pickup_details?.pickup_address?.pincode}
                  </div>
                  <div className="text-xs text-black mt-1">
                    Geo: {application.contact_and_pickup_details?.pickup_address?.latitude}, {application.contact_and_pickup_details?.pickup_address?.longitude}
                  </div>
                </div>

                {!application.contact_and_pickup_details?.return_address?.same_as_pickup_address && (
                  <div className="bg-neutral-800 p-4">
                    <div className="text-xs font-bold text-[#fff] mb-2 uppercase">Return Address</div>
                    <div className="text-sm font-bold">
                      {application.contact_and_pickup_details?.return_address?.address_line_1}
                      {application.contact_and_pickup_details?.return_address?.address_line_2 && <>, {application.contact_and_pickup_details?.return_address?.address_line_2}</>}
                      <br />
                      {application.contact_and_pickup_details?.return_address?.city}, {application.contact_and_pickup_details?.return_address?.state}, {application.contact_and_pickup_details?.return_address?.country} - {application.contact_and_pickup_details?.return_address?.pincode}
                    </div>
                  </div>
                )}
                {application.contact_and_pickup_details?.return_address?.same_as_pickup_address && (
                  <div className="text-xs font-bold">Return address is same as pickup address.</div>
                )}
              </SectionCard>

              {/* Shipping & Capabilities */}
              <SectionCard title="Shipping & Packaging" icon={Truck}>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs text-white font-bold mb-1 uppercase">Shipping Mode</div>
                    <div className="font-bold text-sm capitalize">{application.shipping_and_product_capability?.shipping_mode}</div>
                  </div>
                  <div>
                    <div className="text-xs text-white font-bold mb-1 uppercase">Average Dispatch Time</div>
                    <div className="font-bold text-sm">{application.shipping_and_product_capability?.average_dispatch_time?.replace(/_/g, ' ')}</div>
                  </div>
                  <div>
                    <div className="text-xs text-white font-bold mb-1 uppercase">Provides Dispatch Proof</div>
                    <div className="font-bold text-sm">{application.shipping_and_product_capability?.provides_dispatch_proof ? "Yes" : "No"}</div>
                  </div>
                  <div>
                    <div className="text-xs text-white font-bold mb-1 uppercase">Provides Packaging Proof</div>
                    <div className="font-bold text-sm">{application.shipping_and_product_capability?.provides_packaging_proof ? "Yes" : "No"}</div>
                  </div>
                </div>

                <div>
                  <div className="text-xs text-white font-bold mb-1 uppercase">Inventory Source</div>
                  <div className="text-sm font-bold">{application.shipping_and_product_capability?.inventory_source_description || "N/A"}</div>
                </div>
                <div>
                  <div className="text-xs text-white font-bold mb-1 uppercase">Packaging Capability</div>
                  <div className="text-sm font-bold">{application.shipping_and_product_capability?.packaging_capability_description || "N/A"}</div>
                </div>
              </SectionCard>

              {/* First Product preview */}
              <div className="lg:col-span-2">
                <SectionCard title="First Product Details" icon={Box}>
                  <div className="flex flex-col md:flex-row gap-6">
                    <div className="flex-1 space-y-4">
                      <div>
                        <div className="text-xs text-[#fff] font-bold uppercase mb-1">{application.first_product?.brand_name}</div>
                        <div className="text-xl font-bold">{application.first_product?.product_title}</div>
                        <div className="text-sm font-bold">Handle: {application.first_product?.product_handle}</div>
                      </div>

                      <div>
                        <div className="text-xs text-white font-bold mb-1 uppercase">Description</div>
                        <div className="text-sm text-white font-bold">{application.first_product?.product_description}</div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {application.first_product?.product_tags?.map((tag: string) => (
                          <span key={tag} className="px-2 py-1 bg-white text-black text-xs font-bold">#{tag}</span>
                        ))}
                      </div>
                    </div>

                    <div className="w-full md:w-1/3 space-y-4 bg-white text-black p-4">
                      <div className="flex justify-between items-center pb-2">
                        <span className="text-xs text-black font-bold uppercase">Price</span>
                        <span className="font-bold text-lg text-[#000]">{application.first_product?.currency} {application.first_product?.price}</span>
                      </div>
                      {application.first_product?.compare_at_price && (
                        <div className="flex justify-between items-center pb-2">
                          <span className="text-xs text-black font-bold uppercase">Compare at</span>
                          <span className="font-bold text-sm line-through text-black">{application.first_product?.currency} {application.first_product.compare_at_price}</span>
                        </div>
                      )}
                      <div className="flex justify-between items-center pb-2">
                        <span className="text-xs text-black font-bold uppercase">SKU</span>
                        <span className="font-bold text-sm">{application.first_product?.sku}</span>
                      </div>
                      <div className="flex justify-between items-center pb-2">
                        <span className="text-xs text-black font-bold uppercase">Stock Quantity</span>
                        <span className="font-bold text-sm">{application.first_product?.stock_quantity}</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <div className="text-xs text-white font-bold mb-1 uppercase">Category</div>
                      <div className="text-sm font-bold capitalize">{application.first_product?.category?.replace(/_/g, ' ')} / {application.first_product?.subcategory?.replace(/_/g, ' ')}</div>
                    </div>
                    <div>
                      <div className="text-xs text-white font-bold mb-1 uppercase">Product Type</div>
                      <div className="text-sm font-bold capitalize">{application.first_product?.product_type} - {application.first_product?.condition}</div>
                    </div>
                    <div>
                      <div className="text-xs text-white font-bold mb-1 uppercase">Weight</div>
                      <div className="text-sm font-bold">{application.first_product?.weight?.value} {application.first_product?.weight?.unit}</div>
                    </div>
                    <div>
                      <div className="text-xs text-white font-bold mb-1 uppercase">Dimensions</div>
                      <div className="text-sm font-bold">{application.first_product?.dimensions?.length}x{application.first_product?.dimensions?.width}x{application.first_product?.dimensions?.height} {application.first_product?.dimensions?.unit}</div>
                    </div>
                    <div>
                      <div className="text-xs text-white font-bold mb-1 uppercase">Origin Country</div>
                      <div className="text-sm font-bold">{application.first_product?.product_origin_country}</div>
                    </div>
                    <div>
                      <div className="text-xs text-white font-bold mb-1 uppercase">HSN / Tax Code</div>
                      <div className="font-bold text-sm">{application.first_product?.hsn_or_tax_code || "N/A"}</div>
                    </div>
                    <div>
                      <div className="text-xs text-white font-bold mb-1 uppercase">Min Order Qty</div>
                      <div className="text-sm font-bold">{application.first_product?.minimum_order_quantity}</div>
                    </div>
                    <div>
                      <div className="text-xs text-white font-bold mb-1 uppercase">Dispatch Time</div>
                      <div className="text-sm font-bold">{application.first_product?.dispatch_time?.replace(/_/g, ' ')}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs text-white font-bold mb-1 uppercase">Variant Options</div>
                      {application.first_product?.variant_options?.length > 0 ? (
                        <div className="flex flex-col gap-2 mt-2">
                          {application.first_product.variant_options.map((opt: any, i: number) => (
                            <div key={i} className="text-sm font-bold">
                              <span className="text-white mr-2">{opt.name}:</span>
                              {opt.values.join(", ")}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-sm font-bold">No variants</div>
                      )}
                    </div>
                    <div>
                      <div className="text-xs text-white font-bold mb-1 uppercase">Policies & Care</div>
                      <div className="text-sm mt-2 font-bold">
                        {application.first_product?.return_allowed ? (
                          <div className="text-[#fff]">Returns allowed ({application.first_product?.return_window_days} days)</div>
                        ) : (
                          <div className="text-rose-500">No Returns</div>
                        )}
                        {application.first_product?.care_instructions && (
                          <div className="mt-2 text-white">{application.first_product.care_instructions}</div>
                        )}
                      </div>
                    </div>
                  </div>

                  {application.first_product?.product_images?.length > 0 && (
                    <div>
                      <div className="text-xs text-white font-bold mb-3 uppercase">Product Images</div>
                      <div className="flex gap-4 overflow-x-auto pb-2">
                        {application.first_product.product_images.map((img: string, i: number) => (
                          <img key={i} src={img} alt="Product" className="w-32 h-32 object-cover bg-transparent" />
                        ))}
                      </div>
                    </div>
                  )}
                </SectionCard>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isRejectModalOpen} onOpenChange={setIsRejectModalOpen}>
        <DialogContent showCloseButton={false} className="sm:max-w-md w-[95vw] bg-indigo-950/50 text-white p-8 rounded-none border-none">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Reject Application</DialogTitle>
            <DialogDescription className="text-white mt-2 font-bold">
              Please provide a reason for rejecting {application.business_profile?.business_name}. This will be visible to the applicant.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-6 space-y-4">
            <textarea
              placeholder="Enter rejection reason..."
              className="w-full bg-neutral-950 border-none p-4 text-white focus:outline-none focus:ring-3 focus:ring-[#fff]/5 min-h-[120px] font-bold"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />
            <div className="flex gap-4">
              <button
                onClick={() => setIsRejectModalOpen(false)}
                className="flex-1 py-3 bg-neutral-800 hover:bg-neutral-700 text-white font-bold rounded-full transition-colors cursor-pointer border-none"
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                disabled={isRejecting || !rejectReason}
                className="flex-1 py-3 bg-rose-950 hover:bg-rose-950/50 text-white font-bold rounded-full transition-colors disabled:opacity-50 cursor-pointer border-none"
              >
                Confirm Reject
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={!!storeAction} onOpenChange={() => setStoreAction(null)}>
        <DialogContent showCloseButton={false} className="sm:max-w-md w-[95vw] bg-neutral-900 text-white p-8 rounded-none border-none">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold capitalize">{storeAction?.action} Store</DialogTitle>
            <DialogDescription className="text-white mt-2 font-bold">
              Are you sure you want to {storeAction?.action} this store?
              {storeAction?.action !== 'delete' && storeAction?.action !== 'resume' && " Please provide an optional reason below."}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-6 space-y-4">
            {storeAction?.action !== 'delete' && storeAction?.action !== 'resume' && (
              <textarea
                placeholder="Enter reason (optional)..."
                className="w-full bg-black border border-neutral-700 p-4 text-white focus:outline-none focus:ring-2 focus:ring-[#fff] min-h-[100px] font-bold"
                value={storeStatusReason}
                onChange={(e) => setStoreStatusReason(e.target.value)}
              />
            )}
            <div className="flex gap-4">
              <button
                onClick={() => setStoreAction(null)}
                className="flex-1 py-3 bg-neutral-800 hover:bg-neutral-700 text-white font-bold rounded-full transition-colors cursor-pointer border-none"
              >
                Cancel
              </button>
              <button
                onClick={handleStoreActionConfirm}
                disabled={isUpdatingStore}
                className={`flex-1 py-3 font-bold rounded-full transition-colors disabled:opacity-50 cursor-pointer border-none text-white
                  ${storeAction?.action === 'resume' ? 'bg-green-600 hover:bg-green-700' : 'bg-rose-600 hover:bg-rose-700'}
                `}
              >
                Confirm
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={isDeleteAppModalOpen} onOpenChange={setIsDeleteAppModalOpen}>
        <DialogContent showCloseButton={false} className="sm:max-w-md w-[95vw] bg-black text-white p-8 rounded-none border-none">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Delete Application</DialogTitle>
            <DialogDescription className="text-white mt-2 font-bold">
              Are you sure you want to permanently delete this application? This action cannot be undone.
              {application.store && " The associated store will also be deleted."}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-6 space-y-4">
            <div className="flex gap-4">
              <button
                onClick={() => setIsDeleteAppModalOpen(false)}
                className="flex-1 py-3 bg-white hover:bg-white/80 text-black font-bold rounded-full transition-colors cursor-pointer border-none"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAppConfirm}
                disabled={isDeletingApp}
                className="flex-1 py-3 bg-rose-950 hover:bg-rose-950/50 text-white font-bold rounded-full transition-colors disabled:opacity-50 cursor-pointer border-none"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
