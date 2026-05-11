export default function Header() {
  return (
    <header className="bg-nhs-dark-blue text-white shadow-md">
      {/* Top bar */}
      <div className="bg-nhs-blue px-6 py-3 flex items-center gap-4">
        {/* NHS logo mark */}
        <div className="flex-shrink-0">
          <div className="bg-white text-nhs-blue font-bold text-xl px-3 py-1 rounded-sm leading-tight tracking-tight select-none">
            NHS
          </div>
        </div>
        <div className="border-l border-white/30 pl-4">
          <p className="text-white font-semibold text-base leading-tight">
            UBHealthcare360
          </p>
          <p className="text-blue-200 text-xs leading-tight">
            CHC Assessment-Driven Patient Allocation
          </p>
        </div>
        <div className="ml-auto text-right hidden sm:block">
          <p className="text-blue-200 text-xs">Prototype v0.1.0</p>
          <p className="text-blue-200 text-xs">NHS National Framework 2022</p>
        </div>
      </div>

      {/* Secondary nav bar */}
      <div className="bg-nhs-dark-blue px-6 py-2 flex items-center gap-6">
        <nav className="flex gap-6">
          {["Assessment", "Eligibility", "Provider Matching"].map((item) => (
            <span
              key={item}
              className="text-blue-200 text-sm hover:text-white cursor-default"
            >
              {item}
            </span>
          ))}
        </nav>
        <div className="ml-auto">
          <span className="bg-nhs-green text-white text-xs font-semibold px-2 py-0.5 rounded-sm">
            System Online
          </span>
        </div>
      </div>
    </header>
  );
}
