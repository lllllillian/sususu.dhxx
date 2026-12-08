import { Bookmark, Check, ChevronDown, ChevronUp, Search, Send, Upload, X } from "lucide-react";
import { useMemo, useState } from "react";
import { corpusEntries } from "../data/corpusEntries";
import { useLocalStorage } from "../hooks/useLocalStorage";
import type { CorpusCategory, CorpusEntry } from "../types/corpus";

const categories: ["all" | CorpusCategory, string][] = [["all", "All"], ["word", "Words · 单词"], ["phrase", "Phrases · 短语"], ["sentence", "Sentences · 句子"]];

export default function ExpressionBank({ onClose, teacherMode = false }: { onClose: () => void; teacherMode?: boolean }) {
  const [category, setCategory] = useState<"all" | CorpusCategory>("all");
  const [query, setQuery] = useState("");
  const [saved, setSaved] = useLocalStorage<string[]>("storyforge-saved-expressions", []);
  const [submissions, setSubmissions] = useLocalStorage<CorpusEntry[]>("storyforge-student-expression-submissions", []);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState({ category: "word" as CorpusCategory, expression: "", translationZh: "", example: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const entries = useMemo(() => [...submissions, ...corpusEntries].filter(item => (category === "all" || item.category === category) && `${item.expression} ${item.translationZh} ${item.example}`.toLowerCase().includes(query.toLowerCase())), [category, query, submissions]);
  const submit = () => {
    setError(""); setMessage("");
    if (form.expression.trim().length < 2 || form.translationZh.trim().length < 1 || form.example.trim().length < 8) { setError("请完整填写英文表达、中文释义和英文例句，例句至少 8 个字符。"); return; }
    const entry: CorpusEntry = { id: `student-${Date.now()}`, category: form.category, expression: form.expression.trim(), translationZh: form.translationZh.trim(), example: form.example.trim(), source: "student-pending", saved: false };
    setSubmissions([entry, ...submissions]); setForm({ category: "word", expression: "", translationZh: "", example: "" }); setMessage("投稿成功，已进入待教师审核区。");
  };
  const approve = (id: string) => {
    setSubmissions(submissions.map(item => item.id === id ? { ...item, source: "approved-student-work" } : item));
    setMessage("审核通过：该表达已加入班级语料库。"); setError("");
  };
  const reject = (id: string) => {
    setSubmissions(submissions.filter(item => item.id !== id));
    setMessage("已退回该表达，请学生修改后重新提交。"); setError("");
  };
  const sourceLabel = (source: CorpusEntry["source"]) => source === "teacher" ? "Teacher selected" : source === "approved-student-work" ? "Approved student work" : "Pending review · 待审核";
  if (teacherMode) {
    const pending = submissions.filter(item => item.source === "student-pending");
    return <div className="corpus-panel corpus-review"><header><div><span>TEACHER REVIEW · {String(pending.length).padStart(2,"0")}</span><h2>语料审核</h2><p>检查表达的准确性、语境和迁移价值，再决定通过或退回。</p></div><button onClick={onClose} aria-label="关闭"><X/></button></header>{message && <p className="submit-success corpus-message">{message}</p>}{pending.length ? <div className="corpus-list">{pending.map(item => <article key={item.id} className="pending"><div><span>{item.category}</span><small>Pending review · 待审核</small></div><h3>{item.expression}</h3><p>{item.translationZh}</p><blockquote>{item.example}</blockquote><div className="corpus-review-actions"><button onClick={() => reject(item.id)}><X/>退回修改</button><button onClick={() => approve(item.id)}><Check/>审核通过</button></div></article>)}</div> : <div className="empty-gallery"><h4>当前没有待审核表达</h4><p>学生自主投稿的表达会出现在这里。</p></div>}</div>;
  }
  return <div className="corpus-panel"><header><div><span>CLASS EXPRESSION BANK · {String(entries.length).padStart(2,"0")}</span><h2>班级语料库</h2><p>学生可以主动分享阅读或写作中发现的好表达，教师审核后进入班级精选。</p></div><button onClick={onClose} aria-label="关闭"><X/></button></header><div className="corpus-entry-methods"><section className={`corpus-contribute ${formOpen ? "open" : ""}`}><button className="corpus-contribute__toggle" onClick={() => setFormOpen(value => !value)}><span><Upload/><b>学生自主投稿</b><small>分享阅读或学习中发现的好表达</small></span>{formOpen ? <ChevronUp/> : <ChevronDown/>}</button>{formOpen && <div className="corpus-contribute__form"><label><span>表达类型</span><select value={form.category} onChange={event => setForm({ ...form, category: event.target.value as CorpusCategory })}><option value="word">单词 Word</option><option value="phrase">短语 Phrase</option><option value="sentence">句子 Sentence</option></select></label><label><span>英文表达</span><input value={form.expression} onChange={event => setForm({ ...form, expression: event.target.value })} placeholder="例如：come to one's rescue"/></label><label><span>中文释义</span><input value={form.translationZh} onChange={event => setForm({ ...form, translationZh: event.target.value })} placeholder="例如：前来营救某人"/></label><label className="corpus-contribute__example"><span>英文例句</span><textarea value={form.example} onChange={event => setForm({ ...form, example: event.target.value })} placeholder="请写一个能体现该表达用法的完整英文句子。"/></label><div className="corpus-contribute__actions"><p>投稿后标记为“待审核”，教师通过后进入班级精选。</p><button onClick={submit}><Send/>提交表达</button></div></div>}</section></div>{error && <p className="form-error corpus-message">{error}</p>}{message && <p className="submit-success corpus-message">{message}</p>}<label className="corpus-search"><Search/><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search English expressions..."/></label><div className="corpus-categories">{categories.map(([value, label]) => <button key={value} className={category === value ? "active" : ""} onClick={() => setCategory(value)}>{label}</button>)}</div>{entries.length ? <div className="corpus-list">{entries.map(item => <article key={item.id} className={item.source === "student-pending" ? "pending" : ""}><div><span>{item.category}</span><small>{sourceLabel(item.source)}</small></div><h3>{item.expression}</h3><p>{item.translationZh}</p><blockquote>{item.example}</blockquote><button className={saved.includes(item.id) ? "saved" : ""} onClick={() => setSaved(saved.includes(item.id) ? saved.filter(id => id !== item.id) : [...saved, item.id])}><Bookmark/>{saved.includes(item.id) ? "Saved" : "Save"}</button></article>)}</div> : <div className="empty-gallery"><h4>No expressions found.</h4><p>Try a different keyword or category.</p></div>}</div>;
}
