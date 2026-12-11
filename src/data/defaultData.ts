import type {
  AdminCredentials,
  DailyLog,
  GitHubSyncConfig,
  Milestone,
  ProjectInfo,
  SiteContent,
} from '../types';

export const STORAGE_KEY_PROJECT = 'kresi_project_data';
export const STORAGE_KEY_MILESTONES = 'kreasi_milestones_data';
export const STORAGE_KEY_LOGS = 'kreasi_daily_logs';
export const STORAGE_KEY_ADMIN_CREDS = 'kreasi_admin_creds';
export const STORAGE_KEY_ADMIN_SESSION = 'kreasi_admin_session';
export const STORAGE_KEY_GITHUB_SYNC = 'kreasi_github_sync';
export const STORAGE_KEY_PROJECTS_INDEX = 'kreasi_projects_index';
export const STORAGE_KEY_ACTIVE_PROJECT_ID = 'kreasi_active_project_id';
export const STORAGE_KEY_PROJECTS_MAP = 'kreasi_projects_map';
export const STORAGE_KEY_SITE_CONTENT = 'petative_site_content';

export const DEFAULT_SITE_CONTENT: SiteContent = {
  gallery: [
    {
      id: 'gal-1',
      title: 'Courtyard Concrete Residence',
      location: 'Jakarta Selatan',
      category: 'Architecture & Interior',
      description:
        'Hunian tropis modern dengan material beton ekspos, bukaan kaca penuh, dan kolam courtyard di tengah bangunan.',
      image: 'gallery/courtyard-showcase.jpg',
      instagramUrl: 'https://www.instagram.com/petative_atelier/',
    },
    {
      id: 'gal-2',
      title: 'Minimalist Living & Dining Pavilion',
      location: 'Kebayoran Baru, Jakarta',
      category: 'Interior Design',
      description:
        'Penataan ruang keluarga terbuka dengan pencahayaan alami dan palet material hangat.',
      image:
        'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80',
      instagramUrl: 'https://www.instagram.com/petative_atelier/',
    },
    {
      id: 'gal-3',
      title: 'Warm Contemporary House',
      location: 'BSD City, Tangerang',
      category: 'Design & Build',
      description:
        'Perancangan dan pembangunan rumah tinggal dua lantai dengan fokus pada sirkulasi udara silang.',
      image:
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
      instagramUrl: 'https://www.instagram.com/petative_atelier/',
    },
  ],
  about: {
    headline: 'Tentang Petative Atelier',
    description:
      'Petative Atelier adalah studio arsitektur dan interior yang berfokus pada perancangan ruang yang jujur secara material, fungsional, dan selaras dengan karakter penghuninya. Mulai dari tahap konsep desain, gambar kerja, hingga pelaksanaan konstruksi di lapangan, kami menjaga transparansi progres dan kualitas pengerjaan di setiap proyek.',
    address: 'Architecture & Interior Studio • Indonesia',
    instagram: 'https://www.instagram.com/petative_atelier/',
    whatsapp: '+62 822-3755-4346',
  },
  team: [
    {
      id: 'team-1',
      name: 'Ir. Budi Santoso',
      role: 'Principal Architect & PM',
      photo:
        'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=500&q=80',
    },
    {
      id: 'team-2',
      name: 'Ar. Rina Wijaya',
      role: 'Lead Interior Designer',
      photo:
        'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=500&q=80',
    },
  ],
};

export const DEFAULT_PROJECT_ID = 'kr-2026-08';
export const DEFAULT_PROJECT_CODE = '#KR-2026-08';
export const DEFAULT_PROJECT_TYPE = '🔨 Renovasi Total & Interior';

export const DEFAULT_GITHUB_SYNC: GitHubSyncConfig = {
  owner: 'andiarman',
  repo: 'kreasi-ruangku-tracker',
  branch: 'main',
  token: '',
};

export const DEFAULT_ADMIN_CREDS: AdminCredentials = {
  username: 'admin',
  password: 'password123',
};

export const MASCOT_QUOTES: string[] = [
  'Halo Pak Hendra! Tim tukang sedang semangat memasang keramik hari ini! 🧱',
  'Cat dinding dasar sudah kering sempurna. Rumah impian makin kelihatan cantik! 🎨',
  'Instalasi kabel dan sakelar aman terkendali. Siap lanjut ke tahap interior! ⚡',
  'Pekerjaan lantai kayu parket berjalan sangat rapi. Jangan lupa cek dokumentasi ya! 🪵',
  'Palu dan meteran terus bergerak! Target selesai makin dekat nih! 🔨',
];

export const INITIAL_MASCOT_MESSAGE =
  'Halo Pak Hendra! Pengerjaan struktur & peninggian lantai sudah beres. Hari ini tim kami fokus pemasangan pipa air baru! 🛠️';

export const DEFAULT_PROJECT: ProjectInfo = {
  title: 'Renovasi Rumah Impian - Bpk. Hendra',
  address: 'Jl. Melati Indah No. 45, Kebayoran Baru, Jakarta Selatan',
  startDate: '2026-02-01',
  endDate: '2026-05-15',
  pm: 'Ir. Budi Santoso',
  pmPhone: '+62 822-3755-4346',
};

export const DEFAULT_MILESTONES: Milestone[] = [
  {
    icon: '📐',
    title: '1. Perencanaan, Desain & Survey',
    status: 'Selesai',
    progress: 100,
    target: '01 Feb - 10 Feb',
    desc: 'Pengukuran lokasi, layout 3D interior, persetujuan material & cetak biru.',
  },
  {
    icon: '🔨',
    title: '2. Pembongkaran & Pembersihan Structure',
    status: 'Selesai',
    progress: 100,
    target: '11 Feb - 20 Feb',
    desc: 'Pembongkaran sekat lama, keramik kusam, dan pembersihan puing bangunan.',
  },
  {
    icon: '🧱',
    title: '3. Pekerjaan Struktur & Pasang Dinding',
    status: 'Dalam Proses',
    progress: 75,
    target: '21 Feb - 15 Mar',
    desc: 'Peninggian plafon, peninggian lantai area dapur, dan pasang hebel baru.',
  },
  {
    icon: '⚡',
    title: '4. Instalasi Listrik, Pipa & AC',
    status: 'Dalam Proses',
    progress: 40,
    target: '16 Mar - 05 Apr',
    desc: 'Jalur kabel baru, titik lampu downlight, dan sistem perpipaan air bersih/kotor.',
  },
  {
    icon: '🎨',
    title: '5. Finishing, Pengecatan & Keramik',
    status: 'Belum Dimulai',
    progress: 0,
    target: '06 Apr - 25 Apr',
    desc: 'Plamir dinding, pasang keramik granite 60x60, dan cat dinding Nippon Paint.',
  },
  {
    icon: '🛋️',
    title: '6. Pemasangan Interior & Custom Furniture',
    status: 'Belum Dimulai',
    progress: 0,
    target: '26 Apr - 15 Mei',
    desc: 'Pemasangan Kitchen Set, Wardrobe master bedroom, & lampu gantung hias.',
  },
];

export const DEFAULT_LOGS: DailyLog[] = [
  {
    id: 'log-1',
    date: '2026-02-22',
    title: 'Pekerjaan Plester & Peninggian Lantai Dapur',
    desc: 'Tim tukang telah menyelesaikan plester dinding hebel area dapur serta pengecoran dasar untuk peninggian lantai.',
    image:
      'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'log-2',
    date: '2026-02-24',
    title: 'Pemasangan Jalur Pipa Air & Kabel Downlight',
    desc: 'Pembobokan dinding untuk jalur pipa PVC rucika dan pipa fleksibel listrik titik lampu ruang keluarga.',
    image:
      'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80',
  },
];
