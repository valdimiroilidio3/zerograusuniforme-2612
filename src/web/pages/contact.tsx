import { waUrl } from "@/lib/settings";
import { useState } from "react";
import { Phone, Mail, MapPin, MessageCircle, Clock, CheckCircle } from "lucide-react";
import { toast } from "sonner";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) { toast.error("Preencha os campos obrigatórios"); return; }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 700));
    setLoading(false);
    setSubmitted(true);
    toast.success("Mensagem enviada!");
  };

  return (
    <div className="pb-safe page-enter">
      {/* Info cards */}
      <div className="px-4 pt-3 pb-4 flex flex-col gap-3">
        {[
          { icon: Phone, label: "Telefone", value: "+258 84 830 4000", href: "tel:+258848304000" },
          { icon: MessageCircle, label: "WhatsApp", value: "Toque para falar", href: waUrl() },
          { icon: Mail, label: "Email", value: "zguniforme@gmail.com", href: "mailto:zguniforme@gmail.com" },
          { icon: MapPin, label: "Endereço", value: "N4, Maputo, Moçambique", href: "#" },
          { icon: Clock, label: "Horário", value: "Seg–Sex 8h–18h · Sáb 9h–13h", href: "#" },
        ].map((c) => {
          const Icon = c.icon;
          return (
            <a
              key={c.label}
              href={c.href}
              className="flex items-center gap-3 bg-white rounded-2xl p-4"
              target={c.href.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
            >
              <div className="w-10 h-10 rounded-xl bg-[#F0F0F0] flex items-center justify-center flex-shrink-0">
                <Icon size={18} strokeWidth={1.8} />
              </div>
              <div>
                <p className="text-[11px] text-gray-400 font-semibold">{c.label}</p>
                <p className="text-sm font-bold text-gray-900">{c.value}</p>
              </div>
            </a>
          );
        })}
      </div>

      {/* WhatsApp big CTA */}
      <div className="px-4 pb-4">
        <a
          href={waUrl()}
          className="flex items-center justify-center gap-2 w-full py-4 rounded-2xl font-bold text-white text-sm"
          style={{ background: "#25D366" }}
          target="_blank"
          rel="noopener noreferrer"
        >
          <MessageCircle size={18} />
          FALAR NO WHATSAPP AGORA
        </a>
      </div>

      {/* Form */}
      <div className="px-4 pb-4">
        <div className="bg-white rounded-3xl p-5">
          {submitted ? (
            <div className="flex flex-col items-center py-10 gap-3 text-center">
              <div className="w-14 h-14 rounded-2xl bg-[#F0F0F0] flex items-center justify-center">
                <CheckCircle size={28} className="text-green-500" />
              </div>
              <p className="font-black text-base">Mensagem Enviada!</p>
              <p className="text-sm text-gray-400">Responderemos em breve via WhatsApp ou email.</p>
              <button
                onClick={() => { setSubmitted(false); setForm({ name: "", email: "", phone: "", subject: "", message: "" }); }}
                className="text-xs font-bold underline text-gray-500 mt-2"
              >
                Enviar outra mensagem
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <p className="text-base font-black mb-1">Enviar Mensagem</p>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Nome *"
                className="w-full h-11 px-4 rounded-xl bg-[#F7F7F7] text-sm font-medium focus:outline-none"
              />
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Email *"
                className="w-full h-11 px-4 rounded-xl bg-[#F7F7F7] text-sm font-medium focus:outline-none"
              />
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="Telefone"
                className="w-full h-11 px-4 rounded-xl bg-[#F7F7F7] text-sm font-medium focus:outline-none"
              />
              <select
                name="subject"
                value={form.subject}
                onChange={handleChange}
                className="w-full h-11 px-4 rounded-xl bg-[#F7F7F7] text-sm font-medium focus:outline-none"
              >
                <option value="">Assunto...</option>
                <option>Pedido de Orçamento</option>
                <option>Uniformes Escolares</option>
                <option>Uniformes Profissionais</option>
                <option>Parceria com Escola</option>
                <option>Outro</option>
              </select>
              <textarea
                name="message"
                value={form.message}
                onChange={handleChange}
                placeholder="Mensagem *"
                rows={4}
                className="w-full px-4 py-3 rounded-xl bg-[#F7F7F7] text-sm font-medium focus:outline-none resize-none"
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-2xl bg-black text-white text-sm font-bold disabled:opacity-60 mt-1"
              >
                {loading ? "A enviar..." : "ENVIAR MENSAGEM"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
