import {
  Checkmark20Regular,
  Copy20Regular,
  Document20Regular,
  Link20Regular,
  Table20Regular,
} from '@fluentui/react-icons';
import { useState } from 'react';
import type { GitHubSyncConfig } from '../../types';

interface GoogleWorkspaceModalProps {
  isOpen: boolean;
  projectId: string;
  projectTitle: string;
  githubConfig: GitHubSyncConfig;
  onClose: () => void;
  onShowToast: (msg: string) => void;
}

export function GoogleWorkspaceModal({
  isOpen,
  projectId,
  projectTitle,
  githubConfig,
  onClose,
  onShowToast,
}: GoogleWorkspaceModalProps) {
  const [activeTab, setActiveTab] = useState<'sheets' | 'docs_slides' | 'embed'>(
    'sheets'
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!isOpen) return null;

  const baseUrl =
    typeof window !== 'undefined' && window.location.origin.startsWith('http')
      ? `${window.location.origin}${window.location.pathname}`
      : 'https://andiarman.github.io/kreasi-ruangku-tracker/';

  const embedUrl = `${baseUrl}?project=${encodeURIComponent(projectId)}&embed=1`;
  const rawJsonUrl = `https://raw.githubusercontent.com/${githubConfig.owner}/${githubConfig.repo}/${githubConfig.branch}/public/projects/${projectId}.json`;

  const appsScriptCode = `// Petative Atelier - Live Sync untuk Proyek: ${projectTitle}
// Tempel di Google Sheets -> Ekstensi -> Apps Script, lalu Simpan.

function PETATIVE_RINGKASAN() {
  var url = "${rawJsonUrl}?t=" + new Date().getTime();
  var res = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
  var data = JSON.parse(res.getContentText());
  var p = data.project;
  var ms = data.milestones || [];
  var total = 0;
  for (var i = 0; i < ms.length; i++) total += Number(ms[i].progress || 0);
  var avg = ms.length ? Math.round(total / ms.length) : 0;

  return [
    ["Proyek", p.title],
    ["ID", data.code],
    ["Alamat", p.address],
    ["Mulai", p.startDate],
    ["Target Selesai", p.endDate],
    ["Penanggung Jawab", p.pm],
    ["No. WhatsApp PM", p.pmPhone || "+62 822-3755-4346"],
    ["Progres Keseluruhan", avg + "%"]
  ];
}

function PETATIVE_TAHAPAN() {
  var url = "${rawJsonUrl}?t=" + new Date().getTime();
  var res = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
  var data = JSON.parse(res.getContentText());
  var ms = data.milestones || [];
  var rows = [["Tahapan", "Status", "Progres (%)", "Target", "Keterangan"]];
  for (var i = 0; i < ms.length; i++) {
    rows.push([ms[i].title, ms[i].status, ms[i].progress, ms[i].target, ms[i].desc]);
  }
  return rows;
}`;

  const copyText = async (text: string, key: string, msg: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      onShowToast(msg);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      window.prompt('Salin teks berikut:', text);
    }
  };

  return (
    <div className="fixed inset-0 bg-navyDark/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white neo-border rounded-md p-5 sm:p-6 shadow-neo-lg max-w-xl w-full space-y-4 max-h-[90vh] overflow-y-auto my-auto">
        <div className="flex justify-between items-center border-b border-[#E6DED5] pb-2.5">
          <div>
            <h3 className="font-cute text-lg sm:text-xl font-bold text-[#B8330A]">
              Integrasi Live Google Sheets, Docs &amp; Slides
            </h3>
            <p className="text-[11px] text-[#73706B] font-medium">
              Proyek: <strong className="text-[#2E2D2C]">{projectTitle}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-navyDark font-bold text-lg cursor-pointer"
          >
            &times;
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-3 gap-1.5 bg-[#F6F4EF] border border-[#E6DED5] p-1 rounded-sm text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('sheets')}
            className={`py-2 px-2 rounded-sm cursor-pointer transition flex items-center justify-center gap-1.5 ${
              activeTab === 'sheets'
                ? 'bg-[#B8330A] text-white'
                : 'text-[#73706B] hover:text-[#2E2D2C]'
            }`}
          >
            <Table20Regular className="w-4 h-4 shrink-0" />
            <span>Google Sheets</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('docs_slides')}
            className={`py-2 px-2 rounded-sm cursor-pointer transition flex items-center justify-center gap-1.5 ${
              activeTab === 'docs_slides'
                ? 'bg-[#B8330A] text-white'
                : 'text-[#73706B] hover:text-[#2E2D2C]'
            }`}
          >
            <Document20Regular className="w-4 h-4 shrink-0" />
            <span>Docs &amp; Slides</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('embed')}
            className={`py-2 px-2 rounded-sm cursor-pointer transition flex items-center justify-center gap-1.5 ${
              activeTab === 'embed'
                ? 'bg-[#B8330A] text-white'
                : 'text-[#73706B] hover:text-[#2E2D2C]'
            }`}
          >
            <Link20Regular className="w-4 h-4 shrink-0" />
            <span>Link Embed</span>
          </button>
        </div>

        {activeTab === 'sheets' && (
          <div className="space-y-3 text-xs">
            <div className="bg-[#F5DFD3]/60 border border-[#E6C7B5] p-3 rounded-sm text-[#2E2D2C] space-y-1">
              <p className="font-bold text-[#8F2607]">
                Cara Live Sync ke Google Sheets:
              </p>
              <ol className="list-decimal list-inside space-y-0.5 text-[11px]">
                <li>
                  Buka Google Sheets &rarr; menu{' '}
                  <strong>Ekstensi &rarr; Apps Script</strong>.
                </li>
                <li>
                  Hapus isi awal, tempel script di bawah, lalu klik{' '}
                  <strong>Simpan</strong>.
                </li>
                <li>
                  Di sel Spreadsheet, ketik{' '}
                  <code className="bg-white px-1 rounded-sm font-bold">
                    =PETATIVE_RINGKASAN()
                  </code>{' '}
                  atau{' '}
                  <code className="bg-white px-1 rounded-sm font-bold">
                    =PETATIVE_TAHAPAN()
                  </code>
                  .
                </li>
              </ol>
            </div>

            <div className="relative">
              <pre className="bg-[#2E2D2C] text-[#F6F4EF] p-3 rounded-sm text-[10px] overflow-x-auto max-h-48 leading-relaxed">
                {appsScriptCode}
              </pre>
              <button
                type="button"
                onClick={() =>
                  void copyText(
                    appsScriptCode,
                    'script',
                    'Script Google Sheets berhasil disalin!'
                  )
                }
                className="mt-2 w-full bg-[#B8330A] hover:bg-[#9A2A08] text-white py-2 px-3 rounded-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition"
              >
                {copiedKey === 'script' ? (
                  <Checkmark20Regular className="w-4 h-4" />
                ) : (
                  <Copy20Regular className="w-4 h-4" />
                )}
                <span>
                  {copiedKey === 'script'
                    ? 'Script Tersalin!'
                    : 'Salin Script Google Sheets'}
                </span>
              </button>
            </div>
          </div>
        )}

        {activeTab === 'docs_slides' && (
          <div className="space-y-3 text-xs text-[#2E2D2C]">
            <div className="bg-[#F6F4EF] border border-[#E6DED5] p-3.5 rounded-sm space-y-2">
              <p className="font-bold text-[#B8330A]">
                Cara Embed Live ke Google Docs &amp; Google Slides (PowerPoint):
              </p>
              <p className="text-[11px] text-[#57544F] leading-relaxed">
                Google Docs dan Google Slides tidak mengizinkan iframe website
                langsung di dalam dokumen, tetapi mendukung{' '}
                <strong>Live Link dari Google Sheets</strong>:
              </p>
              <ol className="list-decimal list-inside space-y-1.5 text-[11px]">
                <li>
                  Hubungkan data proyek ke <strong>Google Sheets</strong>{' '}
                  menggunakan script di tab sebelah (
                  <code>=PETATIVE_TAHAPAN()</code>).
                </li>
                <li>
                  Di Google Sheets, blok tabel tahapan atau buat grafik (
                  <em>Sisipkan &rarr; Diagram</em>), lalu tekan{' '}
                  <strong>Ctrl + C</strong>.
                </li>
                <li>
                  Tempel (<strong>Ctrl + V</strong>) di{' '}
                  <strong>Google Docs</strong> atau{' '}
                  <strong>Google Slides</strong>, lalu pilih{' '}
                  <strong>&ldquo;Tautkan ke spreadsheet&rdquo; (Link to spreadsheet)</strong>.
                </li>
                <li>
                  Setiap kali progres di website diperbarui, cukup klik tombol{' '}
                  <strong>Perbarui (Update)</strong> di Docs/Slides!
                </li>
              </ol>
            </div>
          </div>
        )}

        {activeTab === 'embed' && (
          <div className="space-y-3 text-xs">
            <p className="text-[11px] text-[#57544F]">
              Gunakan URL mode embed berikut (tanpa header &amp; footer) untuk
              ditanam langsung di <strong>Google Sites</strong>,{' '}
              <strong>Notion</strong>, <strong>Canva</strong>, atau portal
              iframe lainnya:
            </p>
            <div className="bg-[#F6F4EF] border border-[#E6DED5] p-2.5 rounded-sm break-all font-mono text-[11px] text-[#2E2D2C]">
              {embedUrl}
            </div>
            <button
              type="button"
              onClick={() =>
                void copyText(
                  embedUrl,
                  'embed',
                  'Link Embed proyek berhasil disalin!'
                )
              }
              className="w-full bg-[#B8330A] hover:bg-[#9A2A08] text-white py-2 px-3 rounded-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition"
            >
              {copiedKey === 'embed' ? (
                <Checkmark20Regular className="w-4 h-4" />
              ) : (
                <Copy20Regular className="w-4 h-4" />
              )}
              <span>
                {copiedKey === 'embed' ? 'Link Tersalin!' : 'Salin Link Embed'}
              </span>
            </button>
          </div>
        )}

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 font-bold rounded-sm neo-border-sm text-xs cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
