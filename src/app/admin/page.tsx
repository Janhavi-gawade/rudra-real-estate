'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import {
  Building2,
  Users,
  Calendar,
  Sparkles,
  Plus,
  Trash2,
  Edit,
  Search,
  MessageCircle,
  Phone,
  Eye,
  LogOut,
  Upload,
  CheckCircle2,
  Clock,
  ExternalLink,
  ShieldCheck,
  X,
  Film,
} from 'lucide-react';
import { PropertyItem, EnquiryItem } from '@/types';
import { formatPrice, formatArea, buildWhatsAppUrl, buildCallUrl, formatDate } from '@/lib/utils';
import {
  getCloudinaryConfig,
  isCloudinaryConfigured,
  uploadToCloudinary,
} from '@/lib/cloudinary';

interface AdminCinemaVideo {
  id: string;
  title: string;
  tag: string;
  youtubeId?: string | null;
  videoUrl?: string | null;
  duration: string;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'properties' | 'enquiries' | 'cinema'>('properties');
  const [properties, setProperties] = useState<PropertyItem[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [cinemaVideos, setCinemaVideos] = useState<AdminCinemaVideo[]>([]);
  const [loading, setLoading] = useState(true);

  const [newVideo, setNewVideo] = useState({
    title: '',
    tag: 'PROJECT VIRTUAL TOUR',
    videoInput: '',
    duration: '2:00',
  });
  const [uploadingVideoFile, setUploadingVideoFile] = useState(false);
  const [videoUploadProgress, setVideoUploadProgress] = useState(0);
  const [videoUploadError, setVideoUploadError] = useState('');
  const [savingCinemaVideo, setSavingCinemaVideo] = useState(false);

  // Cloudinary config state (works from Vercel Env Vars OR saved once in browser)
  const [cloudReady, setCloudReady] = useState(false);
  const [cloudNameInput, setCloudNameInput] = useState('');
  const [cloudPresetInput, setCloudPresetInput] = useState('');
  const [showCloudSetup, setShowCloudSetup] = useState(false);
  const [imageUploadError, setImageUploadError] = useState('');

  // Search & Filter in admin
  const [propertySearch, setPropertySearch] = useState('');
  const [enquiryStatusFilter, setEnquiryStatusFilter] = useState('ALL');

  // Modals
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<PropertyItem | null>(null);

  const EMPTY_PROPERTY_FORM = {
    title: '',
    listingType: 'BUY',
    propertyType: 'Apartment',
    bhk: '2',
    price: '',
    priceDisplay: '',
    carpetArea: '',
    bedrooms: '2',
    bathrooms: '2',
    balconies: '1',
    floor: '',
    furnishing: 'Semi-Furnished',
    possessionStatus: 'Ready to Move',
    possessionDate: 'Immediate',
    locality: 'Keshav Nagar',
    address: 'Keshav Nagar, Mundhwa, Pune',
    landmark: '',
    reraNumber: '',
    videoUrl: '',
    isFeatured: false,
    description: '',
    images: [] as { url: string; caption?: string }[],
  };

  // New / Edit Property Form state
  const [newProp, setNewProp] = useState(EMPTY_PROPERTY_FORM);

  const [uploadingImages, setUploadingImages] = useState(false);
  const [uploadingPropVideo, setUploadingPropVideo] = useState(false);
  const [propVideoProgress, setPropVideoProgress] = useState(0);
  const [propVideoError, setPropVideoError] = useState('');
  const [savingProperty, setSavingProperty] = useState(false);

  // Check auth and fetch data
  const loadData = async () => {
    setLoading(true);
    try {
      const authRes = await fetch('/api/auth/me');
      if (!authRes.ok) {
        router.push('/admin/login');
        return;
      }

      // Safely fetch properties and enquiries
      try {
        const propRes = await fetch('/api/properties');
        if (propRes.ok) {
          const propData = await propRes.json();
          setProperties(propData.properties || []);
        }
      } catch (pErr) {
        console.error('Failed to load properties:', pErr);
      }

      try {
        const enqRes = await fetch('/api/enquiries');
        if (enqRes.ok) {
          const enqData = await enqRes.json();
          setEnquiries(enqData.enquiries || []);
        }
      } catch (eErr) {
        console.error('Failed to load enquiries:', eErr);
      }

      try {
        const vidRes = await fetch('/api/cinema-videos');
        if (vidRes.ok) {
          const vidData = await vidRes.json();
          setCinemaVideos(vidData.videos || []);
        }
      } catch (vErr) {
        console.error('Failed to load cinema videos:', vErr);
      }
    } catch (err) {
      console.error('Admin authentication error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const cfg = getCloudinaryConfig();
    setCloudNameInput(cfg.cloudName);
    setCloudPresetInput(cfg.uploadPreset);
    setCloudReady(isCloudinaryConfigured());
  }, []);

  const handleSaveCloudSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedCloud = cloudNameInput.replace(/\s*\([^)]*\)/g, '').trim();
    const cleanedPreset = cloudPresetInput.trim();
    if (!cleanedCloud || !cleanedPreset) return;
    localStorage.setItem('rudra_cloudinary_cloud', cleanedCloud);
    localStorage.setItem('rudra_cloudinary_preset', cleanedPreset);
    setCloudNameInput(cleanedCloud);
    setCloudPresetInput(cleanedPreset);
    setCloudReady(true);
    setShowCloudSetup(false);
    setVideoUploadError('');
    setImageUploadError('');
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
  };

  // Image upload handler (Cloudinary Direct Upload -> works on Vercel, falls back to local /api/upload on localhost)
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setImageUploadError('');
    setUploadingImages(true);

    try {
      if (isCloudinaryConfigured()) {
        const uploadedUrls: { url: string; caption?: string }[] = [];
        for (let i = 0; i < files.length; i++) {
          const res = await uploadToCloudinary(files[i]);
          uploadedUrls.push({ url: res.url });
        }
        setNewProp((prev) => ({
          ...prev,
          images: [...prev.images, ...uploadedUrls],
        }));
      } else {
        const isRemoteHost =
          typeof window !== 'undefined' &&
          !['localhost', '127.0.0.1'].includes(window.location.hostname);
        if (isRemoteHost) {
          setImageUploadError(
            'Cloud storage (Cloudinary) is not configured yet. Open the "3D Cinema Videos" tab -> Cloud Storage Setup to enter your Cloudinary Cloud Name & Preset.'
          );
          return;
        }

        const formData = new FormData();
        for (let i = 0; i < files.length; i++) {
          formData.append('files', files[i]);
        }

        const res = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });
        if (!res.ok) throw new Error('Upload failed');
        const data = await res.json();
        if (data.urls) {
          const added = data.urls.map((u: string) => ({ url: u }));
          setNewProp((prev) => ({
            ...prev,
            images: [...prev.images, ...added],
          }));
        }
      }
    } catch (err: any) {
      setImageUploadError(err?.message || 'Failed to upload image');
    } finally {
      setUploadingImages(false);
    }
  };

  const openAddPropertyModal = () => {
    setEditingProperty(null);
    setNewProp(EMPTY_PROPERTY_FORM);
    setImageUploadError('');
    setPropVideoError('');
    setAddModalOpen(true);
  };

  const openEditPropertyModal = (prop: PropertyItem) => {
    setEditingProperty(prop);
    setNewProp({
      title: prop.title || '',
      listingType: prop.listingType || 'BUY',
      propertyType: prop.propertyType || 'Apartment',
      bhk: String(prop.bhk || 2),
      price: prop.price ? String(prop.price) : '',
      priceDisplay: prop.priceDisplay || '',
      carpetArea: prop.carpetArea ? String(prop.carpetArea) : '',
      bedrooms: String(prop.bedrooms || prop.bhk || 2),
      bathrooms: String(prop.bathrooms || 2),
      balconies: String(prop.balconies ?? 1),
      floor: prop.floor || '',
      furnishing: prop.furnishing || 'Semi-Furnished',
      possessionStatus: prop.possessionStatus || 'Ready to Move',
      possessionDate: prop.possessionDate || 'Immediate',
      locality: prop.locality || 'Keshav Nagar',
      address: prop.address || '',
      landmark: prop.landmark || '',
      reraNumber: prop.reraNumber || '',
      videoUrl: prop.videoUrl || '',
      isFeatured: Boolean(prop.isFeatured),
      description: prop.description || '',
      images: (prop.images || []).map((img) => ({
        url: img.url,
        caption: img.caption || undefined,
      })),
    });
    setImageUploadError('');
    setPropVideoError('');
    setAddModalOpen(true);
  };

  // Save New or Edited Property
  const handleCreateProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProp.title || !newProp.price) {
      alert('Title and Price are mandatory.');
      return;
    }

    setSavingProperty(true);
    try {
      const isEditing = Boolean(editingProperty);
      const url = isEditing ? `/api/properties/${editingProperty!.id}` : '/api/properties';
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProp),
      });

      if (!res.ok) throw new Error(isEditing ? 'Failed to update listing' : 'Failed to create listing');
      setAddModalOpen(false);
      setEditingProperty(null);
      setNewProp(EMPTY_PROPERTY_FORM);
      setPropVideoError('');
      setImageUploadError('');
      await loadData();
    } catch (err: any) {
      alert(err.message || 'Error saving property');
    } finally {
      setSavingProperty(false);
    }
  };

  // Property Walkthrough Video Upload Handler (works locally via /api/upload or via Cloudinary on Vercel)
  const handlePropertyVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPropVideoError('');
    setPropVideoProgress(0);

    if (isCloudinaryConfigured()) {
      setUploadingPropVideo(true);
      try {
        const res = await uploadToCloudinary(file, (pct) => setPropVideoProgress(pct));
        setNewProp((prev) => ({ ...prev, videoUrl: res.url }));
      } catch (err: any) {
        setPropVideoError(err?.message || 'Failed to upload video to Cloudinary.');
      } finally {
        setUploadingPropVideo(false);
      }
      return;
    }

    const isRemoteHost =
      typeof window !== 'undefined' &&
      !['localhost', '127.0.0.1'].includes(window.location.hostname);

    if (isRemoteHost) {
      setPropVideoError(
        'Cloud upload is not configured yet on Vercel. Upload locally on localhost:3000/admin, or configure Cloudinary in the 3D Cinema Videos tab, or paste a video link below.'
      );
      e.target.value = '';
      return;
    }

    setUploadingPropVideo(true);
    const formData = new FormData();
    formData.append('files', file);

    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      if (!res.ok) throw new Error(`Upload failed (HTTP ${res.status})`);
      const data = await res.json();
      if (data.urls?.[0]) {
        setNewProp((prev) => ({ ...prev, videoUrl: data.urls[0] }));
      }
    } catch (err: any) {
      setPropVideoError(err?.message || 'Failed to upload video file.');
    } finally {
      setUploadingPropVideo(false);
    }
  };

  // Delete property
  const handleDeleteProperty = async (id: string) => {
    if (!confirm('Are you sure you want to delete this property listing permanently?')) return;
    try {
      const res = await fetch(`/api/properties/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setProperties(properties.filter((p) => p.id !== id));
      }
    } catch (e) {
      alert('Failed to delete property');
    }
  };

  // Update lead status
  const handleUpdateLeadStatus = async (id: string, status: string) => {
    try {
      await fetch(`/api/enquiries/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      setEnquiries(
        enquiries.map((enq) => (enq.id === id ? { ...enq, status: status as any } : enq))
      );
    } catch (e) {
      alert('Failed to update status');
    }
  };

  // Upload MP4/MOV/WebM video file for 3D Cinema
  // Uses direct Browser-to-Cloudinary upload when configured (bypasses Vercel 4.5MB limit & converts .MOV -> .MP4 automatically!)
  const handleCinemaVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setVideoUploadError('');
    setVideoUploadProgress(0);

    if (isCloudinaryConfigured()) {
      setUploadingVideoFile(true);
      try {
        const result = await uploadToCloudinary(file, (pct) => {
          setVideoUploadProgress(pct);
        });
        setNewVideo((prev) => ({ ...prev, videoInput: result.url }));
      } catch (err: any) {
        setVideoUploadError(
          err?.message || 'Cloudinary upload failed. Please check your Cloud Name and Unsigned Upload Preset.'
        );
      } finally {
        setUploadingVideoFile(false);
      }
      return;
    }

    const isRemoteHost =
      typeof window !== 'undefined' &&
      !['localhost', '127.0.0.1'].includes(window.location.hostname);

    if (isRemoteHost) {
      setShowCloudSetup(true);
      setVideoUploadError(
        `Connect your free Cloudinary account above (takes 1 min) to upload "${file.name}" (${(file.size / (1024 * 1024)).toFixed(1)} MB) directly from Vercel and convert .MOV to fast .mp4 automatically.`
      );
      e.target.value = '';
      return;
    }

    setUploadingVideoFile(true);
    const formData = new FormData();
    formData.append('files', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) {
        let msg = `Upload failed (HTTP ${res.status}).`;
        try {
          const errData = await res.json();
          if (errData?.error) msg = errData.error;
        } catch {
          if (res.status === 413) {
            msg = 'File exceeds server upload limit. Connect Cloudinary above or paste a hosted .mp4 URL in Option B.';
          }
        }
        setVideoUploadError(msg);
        return;
      }
      const data = await res.json();
      if (data.urls?.[0]) {
        setNewVideo((prev) => ({ ...prev, videoInput: data.urls[0] }));
      } else {
        setVideoUploadError('Upload completed without a returned file URL.');
      }
    } catch (err: any) {
      setVideoUploadError(
        err?.message || 'Failed to upload video file. Connect Cloudinary above or paste a hosted .mp4 URL in Option B.'
      );
    } finally {
      setUploadingVideoFile(false);
    }
  };

  // Save Cinema Video to Database
  const handleAddCinemaVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVideo.title.trim()) {
      setVideoUploadError('Please enter a Video Title.');
      return;
    }
    if (!newVideo.videoInput.trim()) {
      setVideoUploadError(
        'Please wait for Option A video upload to succeed (under 100 MB on Cloudinary) or paste a video link in Option B.'
      );
      return;
    }

    setSavingCinemaVideo(true);
    try {
      const res = await fetch('/api/cinema-videos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newVideo),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save video');
      setCinemaVideos((prev) => [...prev, data.video]);
      setNewVideo({
        title: '',
        tag: 'PROJECT VIRTUAL TOUR',
        videoInput: '',
        duration: '2:00',
      });
    } catch (err: any) {
      alert(err.message || 'Failed to add cinema video');
    } finally {
      setSavingCinemaVideo(false);
    }
  };

  // Delete Cinema Video
  const handleDeleteCinemaVideo = async (id: string) => {
    if (!confirm('Remove this video from the 3D Cinema section?')) return;
    try {
      const res = await fetch(`/api/cinema-videos/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setCinemaVideos((prev) => prev.filter((v) => v.id !== id));
      }
    } catch (e) {
      alert('Failed to delete cinema video');
    }
  };

  // Stats
  const totalProperties = properties.length;
  const availableProperties = properties.filter((p) => p.status === 'AVAILABLE').length;
  const newLeads = enquiries.filter((e) => e.status === 'NEW').length;
  const scheduledVisits = enquiries.filter((e) => e.enquiryType === 'SCHEDULE_VISIT').length;

  return (
    <div className="min-h-screen bg-[#050E21] text-slate-100 flex flex-col">
      {/* Top Admin Navbar */}
      <nav className="bg-[#08183A] border-b border-[#0D224D] px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="relative w-10 h-10 rounded-xl overflow-hidden border border-[#C59B27]/40 bg-white p-0.5 shrink-0">
            <Image
              src="/branding/rudra-logo.jpg"
              alt="Rudra Property"
              fill
              className="object-contain"
            />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold font-serif text-white tracking-wide">
              RUDRA PROPERTY <span className="text-[#C59B27]">ADMIN HQ</span>
            </h1>
            <p className="text-[10px] text-slate-400">Brokerage Management & Lead CRM</p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <Link
            href="/"
            target="_blank"
            className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-slate-300 transition-colors"
          >
            <span>Live Website</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#C59B27]" />
          </Link>

          <button
            onClick={handleLogout}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900 border border-rose-800 text-xs text-rose-300 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </nav>

      {/* Main Admin Content Container */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1">
        {/* Metric Cards Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-[#08183A] p-5 rounded-2xl border border-[#0D224D] shadow-md">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">
                Total Properties
              </span>
              <Building2 className="w-5 h-5 text-[#C59B27]" />
            </div>
            <span className="text-2xl sm:text-3xl font-bold font-serif text-white">
              {totalProperties}
            </span>
            <span className="text-[11px] text-emerald-400 block mt-1">
              {availableProperties} Active Listings
            </span>
          </div>

          <div className="bg-[#08183A] p-5 rounded-2xl border border-[#0D224D] shadow-md">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">
                New Leads
              </span>
              <Users className="w-5 h-5 text-amber-400" />
            </div>
            <span className="text-2xl sm:text-3xl font-bold font-serif text-amber-400">
              {newLeads}
            </span>
            <span className="text-[11px] text-slate-400 block mt-1">Pending Follow-up</span>
          </div>

          <div className="bg-[#08183A] p-5 rounded-2xl border border-[#0D224D] shadow-md">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">
                Scheduled Visits
              </span>
              <Calendar className="w-5 h-5 text-emerald-400" />
            </div>
            <span className="text-2xl sm:text-3xl font-bold font-serif text-emerald-400">
              {scheduledVisits}
            </span>
            <span className="text-[11px] text-slate-400 block mt-1">Site Pickups / Tours</span>
          </div>

          <div className="bg-[#08183A] p-5 rounded-2xl border border-[#0D224D] shadow-md">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">
                Total Inquiries
              </span>
              <Sparkles className="w-5 h-5 text-blue-400" />
            </div>
            <span className="text-2xl sm:text-3xl font-bold font-serif text-white">
              {enquiries.length}
            </span>
            <span className="text-[11px] text-slate-400 block mt-1">Direct Customer Contacts</span>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex items-center justify-between border-b border-[#0D224D] pb-4 mb-6">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setActiveTab('properties')}
              className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'properties'
                  ? 'bg-gradient-to-r from-[#C59B27] to-[#E0B345] text-[#050E21] shadow-lg'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              Properties Portfolio ({properties.length})
            </button>
            <button
              onClick={() => setActiveTab('enquiries')}
              className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center space-x-2 cursor-pointer ${
                activeTab === 'enquiries'
                  ? 'bg-gradient-to-r from-[#C59B27] to-[#E0B345] text-[#050E21] shadow-lg'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <span>Customer Leads & CRM</span>
              {newLeads > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold">
                  {newLeads} new
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('cinema')}
              className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center space-x-2 cursor-pointer ${
                activeTab === 'cinema'
                  ? 'bg-gradient-to-r from-[#C59B27] to-[#E0B345] text-[#050E21] shadow-lg'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Film className="w-4 h-4" />
              <span>3D Cinema Videos ({cinemaVideos.length})</span>
            </button>
          </div>

          {activeTab === 'properties' && (
            <button
              onClick={openAddPropertyModal}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#C59B27] via-[#E0B345] to-[#B2881E] text-[#050E21] text-xs font-bold flex items-center space-x-1.5 shadow-md hover:brightness-110 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Property</span>
            </button>
          )}
        </div>

        {/* TAB 1: PROPERTIES MANAGEMENT */}
        {activeTab === 'properties' && (
          <div className="space-y-4">
            <div className="bg-[#08183A] rounded-2xl border border-[#0D224D] overflow-hidden">
              <div className="p-4 border-b border-[#0D224D] flex items-center justify-between">
                <div className="relative w-72">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="text"
                    placeholder="Search properties by title, locality..."
                    value={propertySearch}
                    onChange={(e) => setPropertySearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-[#050E21] border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 outline-none"
                  />
                </div>
                <span className="text-xs text-slate-400">
                  Total {properties.length} listings in database
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#050E21]/60 text-slate-400 font-semibold uppercase tracking-wider border-b border-[#0D224D]">
                      <th className="py-3 px-4">Property</th>
                      <th className="py-3 px-4">Locality</th>
                      <th className="py-3 px-4">Type / BHK</th>
                      <th className="py-3 px-4">Price</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Views</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#0D224D] text-slate-300">
                    {properties
                      .filter((p) =>
                        p.title.toLowerCase().includes(propertySearch.toLowerCase()) ||
                        p.locality.toLowerCase().includes(propertySearch.toLowerCase())
                      )
                      .map((p) => (
                        <tr key={p.id} className="hover:bg-white/[0.02]">
                          <td className="py-3 px-4 flex items-center space-x-3">
                            <div className="relative w-12 h-10 rounded-lg overflow-hidden bg-slate-800 shrink-0">
                              <Image
                                src={p.images?.[0]?.url || '/branding/rudra-banner.png'}
                                alt="Thumb"
                                fill
                                className="object-cover"
                              />
                            </div>
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="font-mono text-[10px] text-[#C59B27]">
                                  {p.propertyCode}
                                </span>
                                {p.videoUrl && (
                                  <span className="px-1.5 py-0.2 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-800/80 text-[9px] font-semibold">
                                    Video ✓
                                  </span>
                                )}
                              </div>
                              <Link
                                href={`/properties/${p.slug || p.id}`}
                                target="_blank"
                                className="font-bold text-white hover:text-[#C59B27] line-clamp-1"
                              >
                                {p.title}
                              </Link>
                            </div>
                          </td>
                          <td className="py-3 px-4">{p.locality}</td>
                          <td className="py-3 px-4">
                            {p.bhk} BHK • {p.listingType}
                          </td>
                          <td className="py-3 px-4 font-bold text-white">
                            {p.priceDisplay || formatPrice(p.price, p.listingType)}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                p.status === 'AVAILABLE'
                                  ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                                  : 'bg-rose-950 text-rose-400 border border-rose-800'
                              }`}
                            >
                              {p.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-mono">{p.viewsCount}</td>
                          <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => openEditPropertyModal(p)}
                              className="p-1.5 rounded bg-[#C59B27]/15 hover:bg-[#C59B27]/30 text-[#EAD07C] border border-[#C59B27]/40 cursor-pointer"
                              title="Edit property, photos & video"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <Link
                              href={`/properties/${p.slug || p.id}`}
                              target="_blank"
                              className="p-1.5 rounded bg-white/5 hover:bg-white/10 text-slate-300 inline-block"
                              title="View on public site"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleDeleteProperty(p.id)}
                              className="p-1.5 rounded bg-rose-950/60 hover:bg-rose-900 text-rose-300 border border-rose-800 cursor-pointer"
                              title="Delete Listing"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: CUSTOMER LEADS & CRM */}
        {activeTab === 'enquiries' && (
          <div className="bg-[#08183A] rounded-2xl border border-[#0D224D] overflow-hidden">
            <div className="p-4 border-b border-[#0D224D] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center space-x-2 text-xs">
                <span className="text-slate-400">Filter status:</span>
                {['ALL', 'NEW', 'CONTACTED', 'VISIT_SCHEDULED', 'CONVERTED', 'CLOSED'].map(
                  (st) => (
                    <button
                      key={st}
                      onClick={() => setEnquiryStatusFilter(st)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                        enquiryStatusFilter === st
                          ? 'bg-[#C59B27] text-[#050E21]'
                          : 'bg-white/5 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      {st}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#050E21]/60 text-slate-400 font-semibold uppercase tracking-wider border-b border-[#0D224D]">
                    <th className="py-3 px-4">Client</th>
                    <th className="py-3 px-4">Contact</th>
                    <th className="py-3 px-4">Type & Requirement</th>
                    <th className="py-3 px-4">Visit Date / Note</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Quick Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0D224D] text-slate-300">
                  {enquiries
                    .filter((e) =>
                      enquiryStatusFilter === 'ALL' ? true : e.status === enquiryStatusFilter
                    )
                    .map((enq) => (
                      <tr key={enq.id} className="hover:bg-white/[0.02]">
                        <td className="py-3 px-4">
                          <span className="font-bold text-white block">{enq.name}</span>
                          <span className="text-[10px] text-slate-400">
                            {formatDate(enq.createdAt)}
                          </span>
                        </td>
                        <td className="py-3 px-4 space-y-0.5">
                          <div className="font-mono text-white">{enq.phone}</div>
                          {enq.email && <div className="text-slate-400">{enq.email}</div>}
                        </td>
                        <td className="py-3 px-4 max-w-xs">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-blue-950 text-blue-300 border border-blue-800 mr-2">
                            {enq.enquiryType}
                          </span>
                          <p className="text-slate-300 text-xs mt-1 line-clamp-2">
                            {enq.budget || enq.message || 'General Enquiry'}
                          </p>
                        </td>
                        <td className="py-3 px-4">
                          {enq.preferredDate ? (
                            <div className="font-semibold text-emerald-400">
                              {enq.preferredDate} ({enq.preferredTime || 'Any slot'})
                            </div>
                          ) : (
                            <span className="text-slate-500">—</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <select
                            value={enq.status}
                            onChange={(e) => handleUpdateLeadStatus(enq.id, e.target.value)}
                            className="bg-[#050E21] border border-slate-700 text-xs text-white rounded-lg px-2 py-1 outline-none"
                          >
                            <option value="NEW">NEW</option>
                            <option value="CONTACTED">CONTACTED</option>
                            <option value="VISIT_SCHEDULED">VISIT_SCHEDULED</option>
                            <option value="CONVERTED">CONVERTED</option>
                            <option value="CLOSED">CLOSED</option>
                          </select>
                        </td>
                        <td className="py-3 px-4 text-right space-x-2">
                          <a
                            href={buildWhatsAppUrl(
                              enq.phone,
                              `Hello ${enq.name}, greetings from Rudra Property Consultancy (Pune). Thank you for your inquiry regarding properties in Pune. How may I assist you today?`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white inline-block"
                            title="Chat on WhatsApp"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                          </a>
                          <a
                            href={buildCallUrl(enq.phone)}
                            className="p-1.5 rounded-lg bg-[#C59B27] hover:bg-[#D4AF37] text-[#050E21] inline-block"
                            title="Call Phone"
                          >
                            <Phone className="w-3.5 h-3.5" />
                          </a>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: 3D CINEMA VIDEOS MANAGER */}
        {activeTab === 'cinema' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Add Custom Video Form */}
            <div className="lg:col-span-5 bg-[#08183A] rounded-2xl border border-[#0D224D] p-6 space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-bold font-serif text-white flex items-center space-x-2">
                    <Film className="w-4 h-4 text-[#C59B27]" />
                    <span>Add Your Own Cinema Video</span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowCloudSetup(!showCloudSetup)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border cursor-pointer ${
                      cloudReady
                        ? 'bg-emerald-950/60 border-emerald-700 text-emerald-300'
                        : 'bg-amber-950/60 border-amber-700 text-amber-300'
                    }`}
                  >
                    {cloudReady ? 'Cloud Connected ✓' : 'Setup Cloud Upload'}
                  </button>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Upload .mp4 or .mov directly (auto-converts to fast .mp4 via Cloudinary) or paste any direct video URL.
                </p>
              </div>

              {(showCloudSetup || !cloudReady) && (
                <div className="p-3.5 rounded-xl bg-[#050E21] border border-amber-700/50 space-y-2.5 text-[11px]">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#EAD07C]">
                      Cloudinary Direct Upload (For Vercel Admin)
                    </span>
                    {cloudReady && (
                      <button
                        type="button"
                        onClick={() => setShowCloudSetup(false)}
                        className="text-slate-400 hover:text-white"
                      >
                        Close
                      </button>
                    )}
                  </div>
                  <p className="text-slate-400 leading-relaxed">
                    In Cloudinary Dashboard → Settings → Upload → Add unsigned Upload Preset, then enter below (or set <code className="text-slate-200">NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME</code> &amp; <code className="text-slate-200">NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET</code> in Vercel). Use exact Cloud Name (e.g. <code className="text-slate-200">ebkatouf</code>, without <code className="text-slate-200">(Test)</code>). Videos up to 100 MB &amp; all property photos upload automatically.
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Cloud Name"
                      value={cloudNameInput}
                      onChange={(e) => setCloudNameInput(e.target.value)}
                      className="px-2.5 py-1.5 bg-[#08183A] border border-slate-700 rounded-lg text-white outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Unsigned Preset Name"
                      value={cloudPresetInput}
                      onChange={(e) => setCloudPresetInput(e.target.value)}
                      className="px-2.5 py-1.5 bg-[#08183A] border border-slate-700 rounded-lg text-white outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleSaveCloudSettings}
                    className="px-3 py-1.5 rounded-lg bg-[#C59B27] text-[#050E21] font-bold text-[11px] cursor-pointer hover:brightness-110"
                  >
                    Save Cloud Upload Settings
                  </button>
                </div>
              )}

              <form onSubmit={handleAddCinemaVideo} className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Video Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sample Flat Walkthrough — Pune East"
                    value={newVideo.title}
                    onChange={(e) => setNewVideo({ ...newVideo, title: e.target.value })}
                    className="w-full px-3 py-2 bg-[#050E21] border border-slate-700 rounded-xl outline-none focus:ring-1 focus:ring-[#C59B27]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Badge Tag</label>
                    <input
                      type="text"
                      placeholder="PROJECT VIRTUAL TOUR"
                      value={newVideo.tag}
                      onChange={(e) => setNewVideo({ ...newVideo, tag: e.target.value })}
                      className="w-full px-3 py-2 bg-[#050E21] border border-slate-700 rounded-xl outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Duration</label>
                    <input
                      type="text"
                      placeholder="e.g. 1:45"
                      value={newVideo.duration}
                      onChange={(e) => setNewVideo({ ...newVideo, duration: e.target.value })}
                      className="w-full px-3 py-2 bg-[#050E21] border border-slate-700 rounded-xl outline-none"
                    />
                  </div>
                </div>

                {/* Upload Local MP4 Video File */}
                <div className="p-3.5 rounded-xl bg-[#050E21] border border-slate-700 space-y-2">
                  <label className="block text-slate-300 font-semibold">
                    Option A: Upload Video File (.mp4 / .mov / .webm)
                  </label>
                  <input
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime,video/*"
                    onChange={handleCinemaVideoUpload}
                    className="block w-full text-xs text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#C59B27] file:text-[#050E21] cursor-pointer"
                  />
                  {uploadingVideoFile && (
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[11px] text-[#EAD07C]">
                        <span>
                          {cloudReady ? 'Uploading directly to Cloudinary...' : 'Uploading video file...'}
                        </span>
                        {cloudReady && <span>{videoUploadProgress}%</span>}
                      </div>
                      {cloudReady && (
                        <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#C59B27] transition-all duration-200"
                            style={{ width: `${videoUploadProgress}%` }}
                          />
                        </div>
                      )}
                    </div>
                  )}
                  {videoUploadError && (
                    <p className="text-[11px] text-rose-300 bg-rose-950/60 border border-rose-800 rounded-lg p-2 leading-relaxed">
                      {videoUploadError}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Option B: YouTube Link (Unlisted/Public) or Video URL (Optional if uploaded above)
                  </label>
                  <input
                    type="text"
                    placeholder="https://youtu.be/... or https://youtube.com/watch?v=... or /videos/tour.mp4"
                    value={newVideo.videoInput}
                    onChange={(e) => setNewVideo({ ...newVideo, videoInput: e.target.value })}
                    className="w-full px-3 py-2 bg-[#050E21] border border-slate-700 rounded-xl outline-none font-mono"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    Video over 100 MB? Upload it to YouTube as <strong className="text-slate-200">Unlisted</strong> (no size limit) and paste the link here.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={savingCinemaVideo || uploadingVideoFile}
                  className="w-full py-3 rounded-xl font-bold text-xs text-[#050E21] bg-gradient-to-r from-[#C59B27] via-[#E0B345] to-[#B2881E] hover:brightness-110 shadow-lg cursor-pointer disabled:opacity-60"
                >
                  {uploadingVideoFile
                    ? `Uploading Video (${videoUploadProgress}%)...`
                    : savingCinemaVideo
                      ? 'Publishing Video...'
                      : 'Add to 3D Cinema Section'}
                </button>
              </form>
            </div>

            {/* Active Videos List */}
            <div className="lg:col-span-7 bg-[#08183A] rounded-2xl border border-[#0D224D] p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[#0D224D] pb-3">
                <div>
                  <h3 className="text-base font-bold font-serif text-white">
                    Published Cinema Videos ({cinemaVideos.length})
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    When custom videos are added here, they automatically replace the default placeholders on the live homepage.
                  </p>
                </div>
                <Link
                  href="/#cinematic-videos"
                  target="_blank"
                  className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-[#EAD07C] flex items-center space-x-1"
                >
                  <span>View Section</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>

              {cinemaVideos.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400 border border-dashed border-slate-700 rounded-xl">
                  No custom videos added yet. Currently showing default fallback tours. Add your 2 videos using the form on the left.
                </div>
              ) : (
                <div className="space-y-3">
                  {cinemaVideos.map((vid, idx) => (
                    <div
                      key={vid.id}
                      className="p-4 rounded-xl bg-[#050E21] border border-slate-700/80 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center space-x-2 text-[10px] font-mono text-[#C59B27] mb-1">
                          <span>TOUR 0{idx + 1}</span>
                          <span>•</span>
                          <span>{vid.tag}</span>
                          <span>•</span>
                          <span>{vid.duration}</span>
                        </div>
                        <h4 className="text-sm font-bold text-white truncate">{vid.title}</h4>
                        <p className="text-[11px] text-slate-400 font-mono truncate mt-0.5">
                          {vid.videoUrl || `YouTube ID: ${vid.youtubeId}`}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteCinemaVideo(vid.id)}
                        className="p-2 rounded-lg bg-rose-950/60 hover:bg-rose-900 text-rose-300 border border-rose-800 shrink-0 cursor-pointer"
                        title="Remove Video"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ADD / EDIT PROPERTY MODAL */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#08183A] w-full max-w-2xl rounded-3xl border border-[#0D224D] shadow-2xl p-6 max-h-[90vh] overflow-y-auto text-white">
            <div className="flex items-center justify-between pb-4 border-b border-[#0D224D] mb-4">
              <h2 className="text-lg font-bold font-serif text-white">
                {editingProperty
                  ? `Edit Property (${editingProperty.propertyCode})`
                  : 'Add New Luxury Property Listing'}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setAddModalOpen(false);
                  setEditingProperty(null);
                }}
                className="p-1 rounded-full text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateProperty} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Property Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 3 BHK Ultra Luxury Riverside Flat in Keshav Nagar"
                  value={newProp.title}
                  onChange={(e) => setNewProp({ ...newProp, title: e.target.value })}
                  className="w-full px-3 py-2 bg-[#050E21] border border-slate-700 rounded-xl outline-none focus:ring-1 focus:ring-[#C59B27]"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Listing Type</label>
                  <select
                    value={newProp.listingType}
                    onChange={(e) => setNewProp({ ...newProp, listingType: e.target.value })}
                    className="w-full px-3 py-2 bg-[#050E21] border border-slate-700 rounded-xl outline-none"
                  >
                    <option value="BUY">BUY</option>
                    <option value="RENT">RENT</option>
                    <option value="INVEST">INVEST / COMMERCIAL</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">BHK</label>
                  <select
                    value={newProp.bhk}
                    onChange={(e) => setNewProp({ ...newProp, bhk: e.target.value })}
                    className="w-full px-3 py-2 bg-[#050E21] border border-slate-700 rounded-xl outline-none"
                  >
                    <option value="1">1 BHK</option>
                    <option value="2">2 BHK</option>
                    <option value="3">3 BHK</option>
                    <option value="4">4 BHK</option>
                    <option value="5">5+ BHK</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Price (₹ INR) *</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 11500000"
                    value={newProp.price}
                    onChange={(e) => setNewProp({ ...newProp, price: e.target.value })}
                    className="w-full px-3 py-2 bg-[#050E21] border border-slate-700 rounded-xl outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Price Label</label>
                  <input
                    type="text"
                    placeholder="e.g. ₹1.15 Cr"
                    value={newProp.priceDisplay}
                    onChange={(e) => setNewProp({ ...newProp, priceDisplay: e.target.value })}
                    className="w-full px-3 py-2 bg-[#050E21] border border-slate-700 rounded-xl outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Carpet Area (sq.ft)</label>
                  <input
                    type="number"
                    placeholder="e.g. 1380"
                    value={newProp.carpetArea}
                    onChange={(e) => setNewProp({ ...newProp, carpetArea: e.target.value })}
                    className="w-full px-3 py-2 bg-[#050E21] border border-slate-700 rounded-xl outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">RERA Number</label>
                  <input
                    type="text"
                    placeholder="P521000..."
                    value={newProp.reraNumber}
                    onChange={(e) => setNewProp({ ...newProp, reraNumber: e.target.value })}
                    className="w-full px-3 py-2 bg-[#050E21] border border-slate-700 rounded-xl outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Locality</label>
                  <select
                    value={newProp.locality}
                    onChange={(e) => setNewProp({ ...newProp, locality: e.target.value })}
                    className="w-full px-3 py-2 bg-[#050E21] border border-slate-700 rounded-xl outline-none"
                  >
                    <option value="Keshav Nagar">Keshav Nagar</option>
                    <option value="Mundhwa">Mundhwa</option>
                    <option value="Kharadi">Kharadi</option>
                    <option value="Hadapsar">Hadapsar</option>
                    <option value="Kalyani Nagar">Kalyani Nagar</option>
                    <option value="Koregaon Park">Koregaon Park</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Possession</label>
                  <select
                    value={newProp.possessionStatus}
                    onChange={(e) => setNewProp({ ...newProp, possessionStatus: e.target.value })}
                    className="w-full px-3 py-2 bg-[#050E21] border border-slate-700 rounded-xl outline-none"
                  >
                    <option value="Ready to Move">Ready to Move</option>
                    <option value="Under Construction">Under Construction</option>
                  </select>
                </div>
              </div>

              {/* Photo Upload Section */}
              <div className="p-4 rounded-2xl bg-[#050E21] border border-slate-700 space-y-3">
                <label className="block text-slate-300 font-semibold">
                  Property Photos (Upload Multiple)
                </label>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="block w-full text-xs text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-[#C59B27] file:text-[#050E21] hover:file:brightness-110 cursor-pointer"
                />
                {uploadingImages && (
                  <p className="text-xs text-[#EAD07C]">Uploading and optimizing images...</p>
                )}
                {imageUploadError && (
                  <p className="text-[11px] text-rose-300 bg-rose-950/60 border border-rose-800 rounded-lg p-2 leading-relaxed">
                    {imageUploadError}
                  </p>
                )}

                {/* Previews */}
                {newProp.images.length > 0 && (
                  <div className="flex gap-2 overflow-x-auto pt-2">
                    {newProp.images.map((img, i) => (
                      <div
                        key={i}
                        className="relative w-20 h-16 rounded-lg overflow-hidden border border-slate-600 shrink-0 group"
                      >
                        <Image src={img.url} alt="Uploaded" fill className="object-cover" />
                        <span className="absolute top-1 left-1 bg-black/60 text-[9px] px-1 rounded text-white">
                          #{i + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setNewProp((prev) => ({
                              ...prev,
                              images: prev.images.filter((_, idx) => idx !== i),
                            }))
                          }
                          className="absolute top-1 right-1 bg-rose-600 text-white rounded-full p-0.5 opacity-90 hover:opacity-100 cursor-pointer"
                          title="Remove photo"
                        >
                          <X className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Property Video Upload / URL Section */}
              <div className="p-4 rounded-2xl bg-[#050E21] border border-slate-700 space-y-3">
                <label className="block text-slate-300 font-semibold">
                  Property Walkthrough Video (Optional — File &lt;100 MB, YouTube Link, or URL)
                </label>
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime,video/*"
                  onChange={handlePropertyVideoUpload}
                  className="block w-full text-xs text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-[#C59B27] file:text-[#050E21] hover:file:brightness-110 cursor-pointer"
                />
                {uploadingPropVideo && (
                  <div className="space-y-1">
                    <p className="text-xs text-[#EAD07C]">
                      Uploading property video... {cloudReady ? `${propVideoProgress}%` : ''}
                    </p>
                    {cloudReady && (
                      <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#C59B27] transition-all"
                          style={{ width: `${propVideoProgress}%` }}
                        />
                      </div>
                    )}
                  </div>
                )}
                {propVideoError && (
                  <p className="text-[11px] text-rose-300 bg-rose-950/60 border border-rose-800 rounded-lg p-2 leading-relaxed">
                    {propVideoError}
                  </p>
                )}
                <input
                  type="text"
                  placeholder="Or paste YouTube Unlisted/Public link (for >100 MB videos) or video URL"
                  value={newProp.videoUrl}
                  onChange={(e) => setNewProp({ ...newProp, videoUrl: e.target.value })}
                  className="w-full px-3 py-2 bg-[#08183A] border border-slate-700 rounded-xl outline-none font-mono text-xs"
                />
                {newProp.videoUrl.startsWith('/uploads/') && (
                  <p className="text-[11px] text-amber-300 bg-amber-950/50 border border-amber-800/70 rounded-lg p-2 leading-relaxed">
                    Note: <code>/uploads/...</code> files only live on localhost. Connect Cloudinary in the <strong>3D Cinema Videos</strong> tab (or upload from the live Vercel admin URL) so videos play on all devices.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Address & Landmarks</label>
                <input
                  type="text"
                  placeholder="Near Prestige Chamber, Keshav Nagar-Mundhwa Main Road"
                  value={newProp.address}
                  onChange={(e) => setNewProp({ ...newProp, address: e.target.value })}
                  className="w-full px-3 py-2 bg-[#050E21] border border-slate-700 rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Property Description</label>
                <textarea
                  rows={3}
                  placeholder="Details regarding luxury specifications, marble flooring, river view..."
                  value={newProp.description}
                  onChange={(e) => setNewProp({ ...newProp, description: e.target.value })}
                  className="w-full px-3 py-2 bg-[#050E21] border border-slate-700 rounded-xl outline-none"
                ></textarea>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="featCheck"
                  checked={newProp.isFeatured}
                  onChange={(e) => setNewProp({ ...newProp, isFeatured: e.target.checked })}
                  className="w-4 h-4 rounded text-[#C59B27] bg-[#050E21] border-slate-700 cursor-pointer"
                />
                <label htmlFor="featCheck" className="text-slate-300 cursor-pointer">
                  Feature this listing on the homepage spotlight
                </label>
              </div>

              <button
                type="submit"
                disabled={savingProperty || uploadingImages || uploadingPropVideo}
                className="w-full py-3 rounded-xl font-bold text-xs text-[#050E21] bg-gradient-to-r from-[#C59B27] via-[#E0B345] to-[#B2881E] hover:brightness-110 shadow-lg cursor-pointer transition-all disabled:opacity-60"
              >
                {uploadingImages
                  ? 'Uploading Photos...'
                  : uploadingPropVideo
                    ? `Uploading Video (${propVideoProgress}%)...`
                    : savingProperty
                      ? editingProperty
                        ? 'Saving Changes...'
                        : 'Publishing Property...'
                      : editingProperty
                        ? 'Save Property Changes'
                        : 'Save & Publish to Live Website'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
