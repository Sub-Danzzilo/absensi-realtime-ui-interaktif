interface PetaIlustrasiProps {
  status?: "valid" | "luar" | "belum";
  label?: string;
  caption?: string;
  tinggi?: string;
}

// Peta ilustrasi sederhana (tanpa library peta) untuk M-03, M-08, D-05, D-06.
export default function PetaIlustrasi({ status = "belum", label, caption, tinggi = "h-[110px]" }: PetaIlustrasiProps) {
  const valid = status === "valid";
  return (
    <div>
      <div className={`relative overflow-hidden rounded-control border border-neutral-300 bg-neutral-100 ${tinggi}`} aria-hidden="true">
        <span className="absolute top-1/2 left-0 h-4 w-full -translate-y-1/2 bg-white" />
        <span className="absolute top-0 left-1/3 h-full w-4 bg-white" />
        <span className="absolute top-3 left-3 h-4 w-14 rounded-full bg-neutral-300" />
        <span className="absolute top-3 right-3 h-4 w-14 rounded-full bg-neutral-300" />
        <span className="absolute bottom-3 left-3 h-4 w-14 rounded-full bg-neutral-300" />
        <div
          className={`absolute top-1/2 left-[58%] grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-[10px] font-medium ${
            valid ? "h-[76px] w-[76px] border-2 border-dashed border-primary-600 bg-primary-100 text-primary-600" : "h-[62px] w-[62px] border-2 border-dashed border-neutral-600 text-neutral-600"
          }`}
        >
          {valid && <span className="absolute top-3 h-2 w-2 rounded-full bg-primary-600" />}
          <span className={valid ? "mt-4" : ""}>{label ?? (valid ? "Anda" : "Area kelas")}</span>
        </div>
      </div>
      {caption && <p className="mt-2 text-xs text-neutral-600">{caption}</p>}
    </div>
  );
}
