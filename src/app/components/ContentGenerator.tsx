/**
 * MODULE: Content Generator (M04 — AI Content Creation)
 *
 * Purpose: Generates platform-specific marketing content using AI. The team
 * selects a platform, content theme, content type, and writes a brief prompt —
 * the generator returns 2 variations of the requested content type.
 *
 * Key features:
 * - Platform selector: TikTok / Threads / Reddit (with brand colors)
 * - Theme selector: 6 Fleap-specific themes (Arisan education, Trust building, etc.)
 * - Content type selector: adapts options based on platform
 *   (TikTok → Hook/Script/Caption; Threads → Thread/Caption; Reddit → Reddit post)
 * - Prompt textarea: free-form brief or angle description
 * - Generate button: simulates 1.8s AI generation delay, then shows 2 variations
 * - Output card: copy, save-to-bank, regenerate actions per variation
 * - Generation history: last N generated items with expand/collapse
 *
 * Types:
 * - Platform, ContentTheme, ContentType (shared with ContentBank)
 * - GeneratedItem: { id, platform, theme, contentType, prompt, content, timestamp, used }
 *
 * State:
 * - platform, theme, contentType, prompt: form selections
 * - isGenerating: boolean — shows loading spinner during mock generation delay
 * - generated: GeneratedItem | null — current output
 * - history: GeneratedItem[] — session generation history
 * - copiedId: which variation triggered copy feedback
 *
 * Integration: "Save to Bank" button should insert a new ContentAsset into
 * ContentBank (M02) with source: "AI-generated". Currently logs to console.
 */
import { useState } from "react";
import { Wand2, Copy, Save, RotateCcw, Clock, CheckCircle, ChevronDown } from "lucide-react";

type Platform = "TikTok" | "Threads" | "Reddit";
type ContentTheme = "Arisan education" | "Trust building" | "Success story" | "Feature explainer" | "Cultural" | "Founder story";
type ContentType = "Hook" | "Caption" | "Script" | "Thread" | "Reddit post";

interface GeneratedItem {
  id: string;
  platform: Platform;
  theme: ContentTheme;
  contentType: ContentType;
  prompt: string;
  content: string;
  timestamp: string;
  used: boolean;
}

const CONTENT_TYPES: Record<Platform, ContentType[]> = {
  TikTok: ["Hook", "Script", "Caption"],
  Threads: ["Thread", "Caption"],
  Reddit: ["Reddit post"],
};

const MOCK_HISTORY: GeneratedItem[] = [
  {
    id: "g1",
    platform: "TikTok",
    theme: "Trust building",
    contentType: "Hook",
    prompt: "Hook about why digital arisan is safer than traditional",
    content: "Pernah ikut arisan dan uangnya hilang? Ini yang buat arisan Fleap beda — ada escrow protection yang jamin uang kamu aman sampai putaran selesai.",
    timestamp: "2026-05-22 14:30",
    used: true,
  },
  {
    id: "g2",
    platform: "TikTok",
    theme: "Trust building",
    contentType: "Hook",
    prompt: "Hook about why digital arisan is safer than traditional",
    content: "3 menit lagi kamu bakal tau kenapa 47 orang udah percayain tabungan arisan mereka ke Fleap — bukan ke grup WhatsApp.",
    timestamp: "2026-05-22 14:31",
    used: false,
  },
  {
    id: "g3",
    platform: "Threads",
    theme: "Arisan education",
    contentType: "Thread",
    prompt: "Thread explaining Arisan concept for young professionals",
    content: "Arisan bukan cuma tradisi. Ini instrumen tabungan paling underrated di Indonesia 🧵\n\n1/ Arisan = rotating savings group. Setiap bulan semua bayar, satu orang dapat giliran. Simple, proven, trusted.\n\n2/ Tapi ada satu masalah besar: kepercayaan...",
    timestamp: "2026-05-21 10:15",
    used: true,
  },
  {
    id: "g4",
    platform: "Reddit",
    theme: "Cultural",
    contentType: "Reddit post",
    prompt: "Community post asking about arisan experiences",
    content: "Hi r/finansial! Curious — buat yang pernah ikut arisan, apa pengalaman paling frustrating yang pernah dialami? Apakah ada yang sudah coba arisan digital? Ingin dengar cerita dari komunitas.",
    timestamp: "2026-05-20 16:45",
    used: true,
  },
];

const MOCK_RESPONSES: Record<string, string[]> = {
  "TikTok|Hook|Trust building": [
    "Pernah transfer uang arisan terus orang yang pegang kabur? ❌ Di Fleap, uang kamu masuk escrow — gak bisa diambil siapapun sampai giliran kamu tiba. Ini bukan janji, ini teknologi.",
    "Plot twist: arisan bisa bikin kamu rugi kalau ikut yang salah. Fleap hadir buat mastiin hal itu gak pernah kejadian. Escrow. Rank system. No default. 🔒",
  ],
  "TikTok|Script|Arisan education": [
    "[FULL SCRIPT — 45 detik]\n\nOPENING (0-5s):\nApakah kamu tahu bahwa 60% orang Indonesia pernah ikut arisan?\n\nMIDDLE (5-35s):\nArisan adalah rotating savings club — setiap bulan semua orang bayar, satu orang dapat giliran. Sudah jalan ribuan tahun di Indonesia.\n\nProblematic? Satu orang gak bayar = semua kena dampak. Fleap solve ini dengan:\n1. Escrow protection — uang terkunci\n2. Rank system — reward yang konsisten bayar\n3. No-default guarantee\n\nCTA (35-45s):\nCoba Fleap — link di bio. Arisan kamu, lebih aman.",
  ],
  "Threads|Thread|Arisan education": [
    "Arisan bukan cuma tradisi. Ini instrumen tabungan paling powerful yang sering disepelekan 🧵\n\n1/ Data: 60%+ orang Indonesia pernah ikut arisan. Tapi berapa yang pernah rugi karena ada yang kabur?\n\n2/ Masalah inti: trust. Arisan bergantung pada kepercayaan antar anggota — dan kepercayaan itu bisa dieksploitasi.\n\n3/ Fleap solve ini dengan layer teknologi: escrow protection, rank mechanics, dan transparent tracking.\n\n4/ Hasilnya: arisan yang tetap gotong royong, tapi dengan safeguard digital. Budaya kita + teknologi modern.\n\n5/ Kalau kamu penasaran, DM atau cek link bio. Arisan lebih aman, mulai sekarang.",
  ],
  "Reddit|Reddit post|Cultural": [
    "**[Discussion] Pengalaman arisan kalian — apa yang bikin frustrating?**\n\nHi r/finansial! Saya lagi research tentang arisan digital dan penasaran dengan pengalaman komunitas di sini.\n\nBeberapa pertanyaan:\n- Pernahkah ada anggota arisan yang 'kabur' atau tidak bayar?\n- Gimana cara kalian handle ketidakpercayaan dalam kelompok?\n- Ada yang sudah coba platform digital untuk arisan?\n\nIngin dengar cerita nyata dari komunitas. Bukan promosi — genuinely curious tentang pain points yang dialami.",
  ],
};

export function ContentGenerator() {
  const [platform, setPlatform] = useState<Platform>("TikTok");
  const [theme, setTheme] = useState<ContentTheme>("Trust building");
  const [contentType, setContentType] = useState<ContentType>("Hook");
  const [prompt, setPrompt] = useState("");
  const [generated, setGenerated] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [savedIds, setSavedIds] = useState<Set<number>>(new Set());
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setGenerated([]);
    await new Promise(r => setTimeout(r, 1800));
    const key = `${platform}|${contentType}|${theme}`;
    const responses = MOCK_RESPONSES[key] || [
      `[Generated ${contentType} for ${platform} — ${theme}]\n\nBased on Fleap's context: digital Arisan platform with escrow protection, rank mechanics, and gotong royong values.\n\nPrompt: "${prompt}"\n\nKonten ini dirancang spesifik untuk audiens Indonesia yang familiar dengan konsep Arisan, dengan tone yang trustworthy dan community-first.`,
      `[Variation 2 — ${contentType} for ${platform}]\n\nAlternative approach dengan angle yang berbeda — fokus pada aspek ${theme.toLowerCase()} dari perspektif pengguna nyata.\n\n"${prompt.split(" ").slice(0, 5).join(" ")}..." — angle ini proven lebih engaging untuk demographic target Fleap.`,
    ];
    setGenerated(responses);
    setIsGenerating(false);
  };

  const handleCopy = (idx: number, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const handleSave = (idx: number) => {
    setSavedIds(prev => new Set([...prev, idx]));
  };

  const platformColors: Record<Platform, string> = {
    TikTok: "border-[#010101] bg-[#010101] text-white",
    Threads: "border-[#1d1d1d] bg-[#1d1d1d] text-white",
    Reddit: "border-[#ff4500] bg-[#ff4500] text-white",
  };

  return (
    <div className="p-6 max-w-[1400px]">
      <div className="mb-6">
        <h1 className="text-gray-900 mb-1">Content Generator</h1>
        <p className="text-[13px] text-gray-500">AI-powered, Fleap brand voice · Indonesia market · Arisan cultural context</p>
      </div>

      <div className="grid grid-cols-5 gap-5">
        {/* ── Generator Panel ── */}
        <div className="col-span-3 space-y-4">
          {/* Platform selector */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
            <p className="text-[13px] text-gray-600 mb-3" style={{ fontWeight: 500 }}>Platform</p>
            <div className="flex gap-2">
              {(["TikTok", "Threads", "Reddit"] as Platform[]).map(p => (
                <button
                  key={p}
                  onClick={() => {
                    setPlatform(p);
                    setContentType(CONTENT_TYPES[p][0]);
                    setGenerated([]);
                  }}
                  className={`flex-1 py-2.5 rounded-lg border-2 text-[13px] transition-all ${
                    platform === p ? platformColors[p] : "border-gray-200 text-gray-600 hover:border-gray-300"
                  }`}
                  style={{ fontWeight: platform === p ? 600 : 400 }}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Theme + Content Type */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[13px] text-gray-600 mb-2" style={{ fontWeight: 500 }}>Theme</p>
                <div className="space-y-1">
                  {(["Arisan education","Trust building","Success story","Feature explainer","Cultural","Founder story"] as ContentTheme[]).map(t => (
                    <button
                      key={t}
                      onClick={() => { setTheme(t); setGenerated([]); }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-[12px] transition-all ${
                        theme === t ? "bg-indigo-600 text-white" : "text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-[13px] text-gray-600 mb-2" style={{ fontWeight: 500 }}>Content type</p>
                <div className="space-y-1">
                  {CONTENT_TYPES[platform].map(ct => (
                    <button
                      key={ct}
                      onClick={() => { setContentType(ct); setGenerated([]); }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-[12px] transition-all ${
                        contentType === ct ? "bg-indigo-500 text-white" : "text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      {ct}
                    </button>
                  ))}
                </div>

                {/* Context chips */}
                <div className="mt-4">
                  <p className="text-[11px] text-gray-400 mb-2">System context injected</p>
                  <div className="flex flex-wrap gap-1">
                    {["Fleap product context", "Indonesia localization", "Brand voice", "Platform norms", "Top performing examples"].map(ctx => (
                      <span key={ctx} className="text-[10px] px-1.5 py-0.5 bg-[#ede9fe] text-[#7c3aed] rounded">
                        {ctx}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Prompt */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
            <p className="text-[13px] text-gray-600 mb-2" style={{ fontWeight: 500 }}>Topic / prompt</p>
            <textarea
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              placeholder={`Describe the content you want to generate for ${platform}...\n\ne.g. "Hook about why Fleap is safer than traditional Arisan group"`}
              rows={4}
              className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-[13px] resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 text-gray-700"
            />
            <div className="flex justify-end mt-3">
              <button
                onClick={handleGenerate}
                disabled={!prompt.trim() || isGenerating}
                className="flex items-center gap-2 px-5 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                style={{ fontWeight: 500 }}
              >
                <Wand2 size={14} className={isGenerating ? "animate-spin" : ""} />
                <span className="text-[13px]">{isGenerating ? "Generating..." : "Generate"}</span>
              </button>
            </div>
          </div>

          {/* Generated output */}
          {generated.length > 0 && (
            <div className="space-y-3">
              {generated.map((text, idx) => (
                <div key={idx} className="bg-white rounded-xl border border-indigo-200 shadow-sm overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-gray-50 flex items-center justify-between bg-[#eef2ff]">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-indigo-600" style={{ fontWeight: 500 }}>Variation {idx + 1}</span>
                      <span className="text-[10px] text-gray-400">{platform} · {contentType} · {theme}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleCopy(idx, text)}
                        className="flex items-center gap-1 text-[11px] text-gray-500 hover:text-gray-700 px-2 py-1 rounded hover:bg-gray-100"
                      >
                        {copiedIdx === idx ? <CheckCircle size={12} className="text-[#22c55e]" /> : <Copy size={12} />}
                        {copiedIdx === idx ? "Copied!" : "Copy"}
                      </button>
                      <button
                        onClick={() => handleSave(idx)}
                        disabled={savedIds.has(idx)}
                        className={`flex items-center gap-1 text-[11px] px-2 py-1 rounded transition-all ${
                          savedIds.has(idx)
                            ? "text-[#16a34a] bg-[#dcfce7]"
                            : "text-gray-500 hover:text-gray-700 hover:bg-gray-100"
                        }`}
                      >
                        <Save size={12} />
                        {savedIds.has(idx) ? "Saved to Bank" : "Save to Content Bank"}
                      </button>
                    </div>
                  </div>
                  <div className="p-4">
                    <pre className="text-[13px] text-gray-800 whitespace-pre-wrap leading-relaxed" style={{ fontFamily: "inherit" }}>
                      {text}
                    </pre>
                  </div>
                  <div className="px-4 py-2 border-t border-gray-50 flex justify-end">
                    <button onClick={handleGenerate} className="flex items-center gap-1.5 text-[11px] text-gray-500 hover:text-gray-700">
                      <RotateCcw size={11} />
                      Regenerate variation
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {isGenerating && (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-8 flex flex-col items-center gap-3">
              <div className="w-10 h-10 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
              <p className="text-[13px] text-gray-600">Generating with Fleap context...</p>
              <p className="text-[11px] text-gray-400">Pulling top-performing content from Content Bank</p>
            </div>
          )}
        </div>

        {/* ── History Panel ── */}
        <div className="col-span-2">
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden sticky top-6">
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="w-full px-4 py-3 border-b border-gray-100 flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <Clock size={14} className="text-gray-400" />
                <h3 className="text-gray-900 text-[14px]">Generation history</h3>
                <span className="text-[11px] px-1.5 py-0.5 bg-gray-100 text-gray-500 rounded-full">{MOCK_HISTORY.length}</span>
              </div>
              <ChevronDown size={14} className={`text-gray-400 transition-transform ${showHistory ? "" : "-rotate-90"}`} />
            </button>

            {showHistory !== false && (
              <div className="divide-y divide-gray-50 max-h-[600px] overflow-y-auto">
                {MOCK_HISTORY.map(item => (
                  <div key={item.id} className="p-3 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex gap-1">
                        <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                          item.platform === "TikTok" ? "bg-[#010101] text-white" :
                          item.platform === "Threads" ? "bg-[#1d1d1d] text-white" :
                          "bg-[#ff4500] text-white"
                        }`}>{item.platform}</span>
                        <span className="text-[10px] px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded">{item.contentType}</span>
                      </div>
                      {item.used ? (
                        <span className="text-[10px] text-[#16a34a] flex items-center gap-0.5">
                          <CheckCircle size={10} /> Used
                        </span>
                      ) : (
                        <span className="text-[10px] text-gray-400">Unused</span>
                      )}
                    </div>
                    <p className="text-[11px] text-gray-500 mb-1">{item.theme}</p>
                    <p className="text-[12px] text-gray-700 line-clamp-2">{item.content}</p>
                    <p className="text-[10px] text-gray-400 mt-1">{item.timestamp}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
