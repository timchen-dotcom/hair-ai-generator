"use client";

import { useState, useRef, useCallback } from "react";
import Image from "next/image";

const TECHNIQUES = ["剪髮", "燙髮", "染髮", "護髮"];
const GENDERS = ["女", "男", "中性"];
const STYLES = ["日系透明感", "韓系質感", "陸系網感"];

export default function Home() {
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [technique, setTechnique] = useState(TECHNIQUES[0]);
  const [gender, setGender] = useState(GENDERS[0]);
  const [style, setStyle] = useState(STYLES[0]);
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    setImage(file);
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGenerate = async () => {
    setLoading(true);
    setResult("");
    try {
      const formData = new FormData();
      if (image) formData.append("image", image);
      formData.append("technique", technique);
      formData.append("gender", gender);
      formData.append("style", style);

      const res = await fetch("/api/generate", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.error) {
        setResult(`❌ 錯誤：${data.error}`);
      } else {
        setResult(data.content);
      }
    } catch {
      setResult("❌ 網路錯誤，請稍後再試");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-fuchsia-50 flex flex-col">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-pink-100 sticky top-0 z-10">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-pink-400 to-fuchsia-500 flex items-center justify-center text-white text-lg">
            ✂️
          </div>
          <div>
            <h1 className="text-base font-bold text-gray-800 leading-tight">
              美髮設計師 AI 貼文生成器
            </h1>
            <p className="text-xs text-gray-500">一鍵生成吸睛 IG 商業貼文</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-lg mx-auto w-full px-4 py-6 space-y-5">

        {/* Image Upload */}
        <section className="bg-white rounded-2xl shadow-sm border border-pink-100 p-4">
          <h2 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
            <span className="w-6 h-6 bg-pink-100 rounded-full flex items-center justify-center text-pink-500 text-xs">1</span>
            上傳髮型照片
            <span className="text-xs text-gray-400 font-normal ml-auto">（選填）</span>
          </h2>
          <div
            className={`relative border-2 border-dashed rounded-xl transition-all cursor-pointer overflow-hidden
              ${dragOver ? "border-pink-400 bg-pink-50" : "border-pink-200 hover:border-pink-300 bg-pink-50/50"}`}
            style={{ minHeight: "140px" }}
            onDrop={handleDrop}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onClick={() => fileInputRef.current?.click()}
          >
            {imagePreview ? (
              <div className="relative w-full" style={{ minHeight: "140px" }}>
                <Image
                  src={imagePreview}
                  alt="髮型預覽"
                  fill
                  className="object-cover rounded-xl"
                  unoptimized
                />
                <button
                  className="absolute top-2 right-2 w-7 h-7 bg-black/50 rounded-full flex items-center justify-center text-white text-sm hover:bg-black/70 transition"
                  onClick={(e) => {
                    e.stopPropagation();
                    setImage(null);
                    setImagePreview(null);
                  }}
                >
                  ✕
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
                <div className="w-12 h-12 bg-pink-100 rounded-full flex items-center justify-center mb-3">
                  <svg className="w-6 h-6 text-pink-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 16v-8m-4 4l4-4 4 4M4 20h16" />
                  </svg>
                </div>
                <p className="text-sm text-gray-500">點擊或拖曳上傳照片</p>
                <p className="text-xs text-gray-400 mt-1">支援 JPG、PNG、WEBP</p>
              </div>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
        </section>

        {/* Options */}
        <section className="bg-white rounded-2xl shadow-sm border border-pink-100 p-4 space-y-4">
          <h2 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
            <span className="w-6 h-6 bg-pink-100 rounded-full flex items-center justify-center text-pink-500 text-xs">2</span>
            選擇服務項目
          </h2>

          {/* Technique */}
          <div>
            <p className="text-xs text-gray-500 mb-2 font-medium">技術項目</p>
            <div className="grid grid-cols-4 gap-2">
              {TECHNIQUES.map((t) => (
                <button
                  key={t}
                  onClick={() => setTechnique(t)}
                  className={`py-2 rounded-xl text-sm font-medium transition-all
                    ${technique === t
                      ? "bg-gradient-to-r from-pink-400 to-fuchsia-400 text-white shadow-sm"
                      : "bg-gray-50 text-gray-600 hover:bg-pink-50"
                    }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Gender */}
          <div>
            <p className="text-xs text-gray-500 mb-2 font-medium">客人性別</p>
            <div className="grid grid-cols-3 gap-2">
              {GENDERS.map((g) => (
                <button
                  key={g}
                  onClick={() => setGender(g)}
                  className={`py-2 rounded-xl text-sm font-medium transition-all
                    ${gender === g
                      ? "bg-gradient-to-r from-pink-400 to-fuchsia-400 text-white shadow-sm"
                      : "bg-gray-50 text-gray-600 hover:bg-pink-50"
                    }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* Style */}
          <div>
            <p className="text-xs text-gray-500 mb-2 font-medium">髮型風格</p>
            <div className="grid grid-cols-3 gap-2">
              {STYLES.map((s) => (
                <button
                  key={s}
                  onClick={() => setStyle(s)}
                  className={`py-2 px-1 rounded-xl text-xs font-medium transition-all
                    ${style === s
                      ? "bg-gradient-to-r from-pink-400 to-fuchsia-400 text-white shadow-sm"
                      : "bg-gray-50 text-gray-600 hover:bg-pink-50"
                    }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Generate Button */}
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-pink-400 to-fuchsia-500 text-white font-bold text-base shadow-lg hover:shadow-xl active:scale-[0.98] transition-all disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              AI 正在生成貼文中...
            </span>
          ) : (
            "✨ 立即生成 IG 貼文"
          )}
        </button>

        {/* Result */}
        {result && (
          <section className="bg-white rounded-2xl shadow-sm border border-pink-100 p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <span className="w-6 h-6 bg-pink-100 rounded-full flex items-center justify-center text-pink-500 text-xs">3</span>
                生成結果
              </h2>
              <button
                onClick={handleCopy}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all
                  ${copied
                    ? "bg-green-100 text-green-600"
                    : "bg-pink-50 text-pink-500 hover:bg-pink-100"
                  }`}
              >
                {copied ? (
                  <>
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    已複製！
                  </>
                ) : (
                  <>
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    一鍵複製
                  </>
                )}
              </button>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
              {result}
            </div>
          </section>
        )}

        {/* Ad Banner */}
        <div className="bg-gradient-to-r from-pink-50 to-fuchsia-50 border border-pink-100 rounded-2xl p-4 text-center">
          <p className="text-xs text-gray-500 mb-1">本產生器由 AI 技術驅動</p>
          <p className="text-xs text-gray-600">
            想看更多 AI 運用，請點選：{" "}
            <a
              href="https://www.ewalk.ai/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-pink-500 font-semibold hover:text-fuchsia-500 underline underline-offset-2 transition-colors"
            >
              ewalk.ai
            </a>
          </p>
          <p className="text-xs text-gray-400 mt-1">由 Ewalk.ai 生成加速器強力驅動 🚀</p>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-4 text-xs text-gray-400">
        © 2024 美髮設計師 AI 貼文生成器 · Powered by{" "}
        <a href="https://www.ewalk.ai/" target="_blank" rel="noopener noreferrer" className="text-pink-400 hover:text-pink-500">
          Ewalk.ai
        </a>
      </footer>
    </div>
  );
}
