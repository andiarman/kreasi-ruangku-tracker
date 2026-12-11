import {
  Add20Regular,
  Building20Regular,
  Camera20Regular,
  Delete16Regular,
  Edit16Regular,
  Location16Regular,
  LockClosed20Regular,
  People20Regular,
} from '@fluentui/react-icons';
import { useState, type FormEvent } from 'react';
import type { AboutInfo, GalleryItem, SiteContent, TeamMember } from '../types';

interface HomeGalleryPageProps {
  siteContent: SiteContent;
  isAdmin: boolean;
  onOpenClientPortal: () => void;
  onUpdateSiteContent: (next: SiteContent, commitMsg: string) => void;
}

function resolveImageUrl(img: string): string {
  if (!img) return '';
  if (img.startsWith('http://') || img.startsWith('https://') || img.startsWith('data:')) {
    return img;
  }
  return `${import.meta.env.BASE_URL}${img.replace(/^\/+/, '')}`;
}

export function HomeGalleryPage({
  siteContent,
  isAdmin,
  onOpenClientPortal,
  onUpdateSiteContent,
}: HomeGalleryPageProps) {
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);

  // Admin Modals State
  const [isAddGalleryOpen, setIsAddGalleryOpen] = useState(false);
  const [newGallery, setNewGallery] = useState<Omit<GalleryItem, 'id'>>({
    title: '',
    location: '',
    category: 'Architecture & Interior',
    description: '',
    image: '',
    instagramUrl: 'https://www.instagram.com/petative_atelier/',
  });

  const [isEditAboutOpen, setIsEditAboutOpen] = useState(false);
  const [aboutForm, setAboutForm] = useState<AboutInfo>(siteContent.about);

  const [isAddTeamOpen, setIsAddTeamOpen] = useState(false);
  const [newMember, setNewMember] = useState<Omit<TeamMember, 'id'>>({
    name: '',
    role: '',
    photo: '',
  });

  const handleAddGallerySubmit = (e: FormEvent) => {
    e.preventDefault();
    const item: GalleryItem = {
      ...newGallery,
      id: `gal-${Date.now()}`,
      instagramUrl:
        newGallery.instagramUrl?.trim() ||
        'https://www.instagram.com/petative_atelier/',
    };
    const next: SiteContent = {
      ...siteContent,
      gallery: [item, ...siteContent.gallery],
    };
    onUpdateSiteContent(next, `Add gallery item: ${item.title}`);
    setIsAddGalleryOpen(false);
    setNewGallery({
      title: '',
      location: '',
      category: 'Architecture & Interior',
      description: '',
      image: '',
      instagramUrl: 'https://www.instagram.com/petative_atelier/',
    });
  };

  const handleDeleteGallery = (id: string) => {
    if (!window.confirm('Hapus foto ini dari galeri?')) return;
    const next: SiteContent = {
      ...siteContent,
      gallery: siteContent.gallery.filter((g) => g.id !== id),
    };
    onUpdateSiteContent(next, 'Remove gallery item');
  };

  const handleSaveAbout = (e: FormEvent) => {
    e.preventDefault();
    const next: SiteContent = {
      ...siteContent,
      about: aboutForm,
    };
    onUpdateSiteContent(next, 'Update About Petative Atelier');
    setIsEditAboutOpen(false);
  };

  const handleAddTeamSubmit = (e: FormEvent) => {
    e.preventDefault();
    const member: TeamMember = {
      ...newMember,
      id: `team-${Date.now()}`,
    };
    const next: SiteContent = {
      ...siteContent,
      team: [...siteContent.team, member],
    };
    onUpdateSiteContent(next, `Add team member: ${member.name}`);
    setIsAddTeamOpen(false);
    setNewMember({ name: '', role: '', photo: '' });
  };

  const handleDeleteTeam = (id: string) => {
    if (!window.confirm('Hapus anggota tim ini?')) return;
    const next: SiteContent = {
      ...siteContent,
      team: siteContent.team.filter((t) => t.id !== id),
    };
    onUpdateSiteContent(next, 'Remove team member');
  };

  const waDigits = (siteContent.about.whatsapp || '+62 822-3755-4346')
    .replace(/\D/g, '')
    .replace(/^0/, '62');

  return (
    <div className="space-y-6">
      {/* Hero / Portal Progres Klien Callout */}
      <section className="bg-white border border-[#E6DED5] rounded-md p-5 sm:p-7 shadow-neo relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#B8330A] via-[#DD5B2B] to-[#F5DFD3]" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-block bg-[#F5DFD3] border border-[#E6C7B5] text-[#8F2607] font-semibold text-xs px-3 py-1 rounded-sm">
              PETATIVE ATELIER &bull; Architecture &amp; Interior
            </span>
            <h2 className="font-sans text-2xl sm:text-3xl font-extrabold text-[#2E2D2C] leading-tight">
              Galeri Karya &amp; Dokumentasi Proyek
            </h2>
            <p className="text-xs sm:text-sm text-[#73706B] font-medium leading-relaxed">
              Jelajahi portofolio desain arsitektur dan interior dari{' '}
              <a
                href="https://www.instagram.com/petative_atelier/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#B8330A] font-semibold underline"
              >
                @petative_atelier
              </a>
              . Klik setiap foto untuk melihat lokasi dan detail proyeknya.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenClientPortal}
              className="bg-[#B8330A] hover:bg-[#9A2A08] text-white px-5 py-3 rounded-sm text-xs sm:text-sm font-bold shadow-sm flex items-center justify-center gap-2 cursor-pointer transition"
            >
              <LockClosed20Regular className="w-4 h-4 shrink-0" />
              <span>Portal Progres Klien</span>
            </button>
            <a
              href="https://www.instagram.com/petative_atelier/"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#F6F4EF] hover:bg-[#F5DFD3] text-[#2E2D2C] border border-[#E6DED5] px-5 py-2.5 rounded-sm text-xs font-semibold flex items-center justify-center gap-2 transition"
            >
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4 fill-current text-[#B8330A] shrink-0"
                aria-hidden="true"
              >
                <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
              </svg>
              <span>Feed @petative_atelier</span>
            </a>
          </div>
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="bg-white border border-[#E6DED5] rounded-md p-5 md:p-6 shadow-neo space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E6DED5] pb-3.5">
          <div>
            <h3 className="text-xl font-bold text-[#B8330A] flex items-center gap-2">
              <span className="w-8 h-8 rounded-sm bg-[#F5DFD3] text-[#B8330A] flex items-center justify-center shrink-0">
                <Camera20Regular className="w-5 h-5" />
              </span>
              Galeri Feed Instagram (@petative_atelier)
            </h3>
            <p className="text-xs text-[#73706B] font-medium mt-0.5">
              Klik foto untuk melihat lokasi dan rincian proyek
            </p>
          </div>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setIsAddGalleryOpen(true)}
              className="bg-[#B8330A] hover:bg-[#9A2A08] text-white text-xs font-semibold px-3.5 py-2 rounded-sm flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
            >
              <Add20Regular className="w-4 h-4" /> Tambah Foto Galeri
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {siteContent.gallery.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedItem(item)}
              className="group relative border border-[#E6DED5] rounded-md overflow-hidden bg-[#F6F4EF] cursor-pointer hover-bounce"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#EAE4DC]">
                <img
                  src={resolveImageUrl(item.image)}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
              </div>
              <div className="p-3.5 bg-white border-t border-[#E6DED5] space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#B8330A]">
                    {item.category}
                  </span>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteGallery(item.id);
                      }}
                      className="text-[#73706B] hover:text-[#B8330A] p-1 cursor-pointer"
                      title="Hapus foto galeri"
                    >
                      <Delete16Regular className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <h4 className="font-bold text-sm text-[#2E2D2C] truncate">
                  {item.title}
                </h4>
                <p className="text-xs text-[#73706B] flex items-center gap-1 font-medium">
                  <Location16Regular className="w-3.5 h-3.5 text-[#DD5B2B] shrink-0" />
                  <span className="truncate">{item.location}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* About Section + Team / Employee Grid */}
      <section className="bg-white border border-[#E6DED5] rounded-md p-5 md:p-6 shadow-neo space-y-6">
        {/* About Office */}
        <div className="border-b border-[#E6DED5] pb-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="text-xl font-bold text-[#B8330A] flex items-center gap-2">
              <span className="w-8 h-8 rounded-sm bg-[#F5DFD3] text-[#B8330A] flex items-center justify-center shrink-0">
                <Building20Regular className="w-5 h-5" />
              </span>
              {siteContent.about.headline}
            </h3>
            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setAboutForm(siteContent.about);
                  setIsEditAboutOpen(true);
                }}
                className="bg-[#3F3F40] hover:bg-[#2E2D2C] text-white text-xs font-semibold px-3 py-1.5 rounded-sm flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
              >
                <Edit16Regular className="w-4 h-4" /> Edit About
              </button>
            )}
          </div>
          <p className="text-xs sm:text-sm text-[#57544F] leading-relaxed">
            {siteContent.about.description}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1 text-xs font-semibold">
            <span className="text-[#73706B] flex items-center gap-1.5">
              <Location16Regular className="w-4 h-4 text-[#B8330A]" />
              {siteContent.about.address}
            </span>
            <a
              href={`https://wa.me/${waDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#16A34A] hover:underline"
            >
              WhatsApp: {siteContent.about.whatsapp}
            </a>
          </div>
        </div>

        {/* Team / Employee Grid (Square Box: Photo on Top, Name Below) */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h4 className="text-lg font-bold text-[#2E2D2C] flex items-center gap-2">
                <People20Regular className="w-5 h-5 text-[#B8330A]" />
                <span>Tim &amp; Karyawan Petative Atelier</span>
              </h4>
              <p className="text-xs text-[#73706B]">
                Arsitek, desainer interior, dan pengawas lapangan kami
              </p>
            </div>
            {isAdmin && (
              <button
                type="button"
                onClick={() => setIsAddTeamOpen(true)}
                className="bg-[#B8330A] hover:bg-[#9A2A08] text-white text-xs font-semibold px-3 py-1.5 rounded-sm flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
              >
                <Add20Regular className="w-4 h-4" /> Tambah Karyawan
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {siteContent.team.map((member) => (
              <div
                key={member.id}
                className="bg-[#F6F4EF] border border-[#E6DED5] rounded-md overflow-hidden flex flex-col relative group"
              >
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => handleDeleteTeam(member.id)}
                    className="absolute top-2 right-2 z-10 bg-white/90 hover:bg-[#B8330A] hover:text-white text-[#73706B] p-1.5 rounded-sm border border-[#E6DED5] cursor-pointer transition"
                    title="Hapus anggota tim"
                  >
                    <Delete16Regular className="w-3.5 h-3.5" />
                  </button>
                )}
                {/* Square Photo on Top */}
                <div className="aspect-square w-full bg-[#EAE4DC] overflow-hidden">
                  <img
                    src={resolveImageUrl(member.photo)}
                    alt={member.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                {/* Name & Role Below */}
                <div className="p-3 bg-white border-t border-[#E6DED5] text-center">
                  <h5 className="font-bold text-xs sm:text-sm text-[#2E2D2C] truncate">
                    {member.name}
                  </h5>
                  <p className="text-[11px] font-medium text-[#73706B] truncate mt-0.5">
                    {member.role}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Detail Lightbox Modal (shows Project Location when photo is clicked) */}
      {selectedItem && (
        <div
          className="fixed inset-0 bg-navyDark/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="bg-white border border-[#E6DED5] rounded-md shadow-neo-lg max-w-2xl w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative bg-black max-h-[60vh] flex items-center justify-center">
              <img
                src={resolveImageUrl(selectedItem.image)}
                alt={selectedItem.title}
                className="max-h-[60vh] w-full object-contain"
              />
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="absolute top-3 right-3 bg-[#B8330A] text-white w-8 h-8 rounded-sm font-bold text-base cursor-pointer"
              >
                &times;
              </button>
            </div>
            <div className="p-5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="bg-[#F5DFD3] text-[#8F2607] border border-[#E6C7B5] text-[11px] font-bold px-2.5 py-0.5 rounded-sm">
                  {selectedItem.category}
                </span>
                <span className="text-xs font-bold text-[#B8330A] flex items-center gap-1">
                  <Location16Regular className="w-4 h-4" />
                  Lokasi Proyek: {selectedItem.location}
                </span>
              </div>
              <h3 className="text-lg font-bold text-[#2E2D2C]">
                {selectedItem.title}
              </h3>
              <p className="text-xs text-[#57544F] leading-relaxed">
                {selectedItem.description}
              </p>
              <div className="pt-2 flex flex-wrap gap-2">
                <a
                  href={
                    selectedItem.instagramUrl ||
                    'https://www.instagram.com/petative_atelier/'
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#B8330A] hover:bg-[#9A2A08] text-white px-4 py-2 rounded-sm text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  Lihat di Instagram (@petative_atelier) &rarr;
                </a>
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  className="bg-[#F6F4EF] border border-[#E6DED5] text-[#2E2D2C] px-4 py-2 rounded-sm text-xs font-semibold cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Admin: Add Gallery Item Modal */}
      {isAddGalleryOpen && (
        <div className="fixed inset-0 bg-navyDark/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-[#E6DED5] rounded-md p-5 shadow-neo-lg max-w-md w-full space-y-3 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-[#E6DED5] pb-2">
              <h3 className="font-bold text-base">Tambah Foto Galeri</h3>
              <button
                type="button"
                onClick={() => setIsAddGalleryOpen(false)}
                className="text-slate-400 hover:text-navyDark font-bold text-lg cursor-pointer"
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleAddGallerySubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold block mb-1">Nama Proyek</label>
                <input
                  type="text"
                  required
                  value={newGallery.title}
                  onChange={(e) =>
                    setNewGallery({ ...newGallery, title: e.target.value })
                  }
                  className="w-full bg-[#F6F4EF] border border-[#E6DED5] p-2 rounded-sm font-semibold"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold block mb-1">Lokasi Proyek</label>
                  <input
                    type="text"
                    required
                    placeholder="misal: Jakarta Selatan"
                    value={newGallery.location}
                    onChange={(e) =>
                      setNewGallery({ ...newGallery, location: e.target.value })
                    }
                    className="w-full bg-[#F6F4EF] border border-[#E6DED5] p-2 rounded-sm font-semibold"
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">Kategori</label>
                  <input
                    type="text"
                    required
                    value={newGallery.category}
                    onChange={(e) =>
                      setNewGallery({ ...newGallery, category: e.target.value })
                    }
                    className="w-full bg-[#F6F4EF] border border-[#E6DED5] p-2 rounded-sm font-semibold"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold block mb-1">URL Gambar</label>
                <input
                  type="url"
                  required
                  placeholder="https://..."
                  value={newGallery.image}
                  onChange={(e) =>
                    setNewGallery({ ...newGallery, image: e.target.value })
                  }
                  className="w-full bg-[#F6F4EF] border border-[#E6DED5] p-2 rounded-sm font-semibold"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">
                  Link Post Instagram (Opsional)
                </label>
                <input
                  type="url"
                  value={newGallery.instagramUrl}
                  onChange={(e) =>
                    setNewGallery({
                      ...newGallery,
                      instagramUrl: e.target.value,
                    })
                  }
                  className="w-full bg-[#F6F4EF] border border-[#E6DED5] p-2 rounded-sm font-semibold"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Deskripsi Singkat</label>
                <textarea
                  rows={2}
                  required
                  value={newGallery.description}
                  onChange={(e) =>
                    setNewGallery({
                      ...newGallery,
                      description: e.target.value,
                    })
                  }
                  className="w-full bg-[#F6F4EF] border border-[#E6DED5] p-2 rounded-sm font-semibold"
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsAddGalleryOpen(false)}
                  className="px-4 py-2 bg-slate-200 font-bold rounded-sm cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#B8330A] text-white font-bold rounded-sm cursor-pointer"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Admin: Edit About Modal */}
      {isEditAboutOpen && (
        <div className="fixed inset-0 bg-navyDark/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-[#E6DED5] rounded-md p-5 shadow-neo-lg max-w-md w-full space-y-3 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-[#E6DED5] pb-2">
              <h3 className="font-bold text-base">Edit About Petative Atelier</h3>
              <button
                type="button"
                onClick={() => setIsEditAboutOpen(false)}
                className="text-slate-400 hover:text-navyDark font-bold text-lg cursor-pointer"
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleSaveAbout} className="space-y-3 text-xs">
              <div>
                <label className="font-bold block mb-1">Judul</label>
                <input
                  type="text"
                  required
                  value={aboutForm.headline}
                  onChange={(e) =>
                    setAboutForm({ ...aboutForm, headline: e.target.value })
                  }
                  className="w-full bg-[#F6F4EF] border border-[#E6DED5] p-2 rounded-sm font-semibold"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Deskripsi Kantor</label>
                <textarea
                  rows={4}
                  required
                  value={aboutForm.description}
                  onChange={(e) =>
                    setAboutForm({ ...aboutForm, description: e.target.value })
                  }
                  className="w-full bg-[#F6F4EF] border border-[#E6DED5] p-2 rounded-sm font-semibold"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Alamat Studio</label>
                <input
                  type="text"
                  required
                  value={aboutForm.address}
                  onChange={(e) =>
                    setAboutForm({ ...aboutForm, address: e.target.value })
                  }
                  className="w-full bg-[#F6F4EF] border border-[#E6DED5] p-2 rounded-sm font-semibold"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">No. WhatsApp Kantor</label>
                <input
                  type="text"
                  required
                  value={aboutForm.whatsapp}
                  onChange={(e) =>
                    setAboutForm({ ...aboutForm, whatsapp: e.target.value })
                  }
                  className="w-full bg-[#F6F4EF] border border-[#E6DED5] p-2 rounded-sm font-semibold"
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsEditAboutOpen(false)}
                  className="px-4 py-2 bg-slate-200 font-bold rounded-sm cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#B8330A] text-white font-bold rounded-sm cursor-pointer"
                >
                  Simpan About
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Admin: Add Team Member Modal */}
      {isAddTeamOpen && (
        <div className="fixed inset-0 bg-navyDark/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-[#E6DED5] rounded-md p-5 shadow-neo-lg max-w-md w-full space-y-3 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-[#E6DED5] pb-2">
              <h3 className="font-bold text-base">Tambah Anggota Tim</h3>
              <button
                type="button"
                onClick={() => setIsAddTeamOpen(false)}
                className="text-slate-400 hover:text-navyDark font-bold text-lg cursor-pointer"
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleAddTeamSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold block mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={newMember.name}
                  onChange={(e) =>
                    setNewMember({ ...newMember, name: e.target.value })
                  }
                  className="w-full bg-[#F6F4EF] border border-[#E6DED5] p-2 rounded-sm font-semibold"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Jabatan / Divisi</label>
                <input
                  type="text"
                  required
                  placeholder="misal: Architect / Interior Designer"
                  value={newMember.role}
                  onChange={(e) =>
                    setNewMember({ ...newMember, role: e.target.value })
                  }
                  className="w-full bg-[#F6F4EF] border border-[#E6DED5] p-2 rounded-sm font-semibold"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">URL Foto</label>
                <input
                  type="url"
                  required
                  placeholder="https://..."
                  value={newMember.photo}
                  onChange={(e) =>
                    setNewMember({ ...newMember, photo: e.target.value })
                  }
                  className="w-full bg-[#F6F4EF] border border-[#E6DED5] p-2 rounded-sm font-semibold"
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsAddTeamOpen(false)}
                  className="px-4 py-2 bg-slate-200 font-bold rounded-sm cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#B8330A] text-white font-bold rounded-sm cursor-pointer"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
