import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-5 px-6 text-center page-enter">
      <p className="text-8xl font-black text-[#F0F0F0]">404</p>
      <div>
        <p className="text-xl font-black mb-1">Página não encontrada</p>
        <p className="text-sm text-gray-400">Esta página não existe ou foi movida.</p>
      </div>
      <Link href="/">
        <button className="px-6 py-3.5 bg-black text-white text-sm font-bold rounded-2xl">
          VOLTAR AO INÍCIO
        </button>
      </Link>
    </div>
  );
}
