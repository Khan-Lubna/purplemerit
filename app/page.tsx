const navigation = ["Nav 1", "Nav 2", "Nav 3", "Nav 4"];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#fafafa] text-[#383838]">
      {/* Header */}
      <header className="h-9 border-b border-[#eeeeee] bg-[#f5f5f5]">
        <div className="mx-auto flex h-full max-w-[800px] items-center justify-between px-3">
          <div
            className="h-[14px] w-[62px] bg-[#c5c5c5]"
            aria-label="Logo placeholder"
          />

          <nav className="hidden items-center gap-6 sm:flex">
            {navigation.map((item) => (
              <a
                key={item}
                href="#"
                className="text-[9px] text-[#777] hover:text-black"
              >
                {item}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <a
              href="/login"
              className="text-[9px] text-[#333] hover:text-black"
            >
              Sign in
            </a>
            <a
              href="/login"
              className="rounded-[2px] bg-[#222] px-3 py-[5px] text-[9px] text-white hover:bg-[#444]"
            >
              Join as a Creator
            </a>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto flex max-w-[800px] flex-col items-center px-5 pb-16 pt-[48px] text-center">
        <p className="mb-3 text-[8px] tracking-[1.2px] text-[#999]">
          PLACEHOLDER EYEBROW TEXT
        </p>

        <h1 className="max-w-[440px] text-[28px] font-bold leading-[1.15] text-[#383838] sm:text-[28px]">
          Lo-Fi Dummy Headline Goes Here
        </h1>

        <p className="mt-3 max-w-[380px] text-[11px] leading-[1.35] text-[#888]">
          Placeholder supporting copy for the dummy landing page. This
          text stands in for real messaging until content is finalized.
        </p>

        <div className="mt-3 flex items-center gap-2">
          <a
            href="/login"
            className="rounded-[2px] bg-[#4a4a4a] px-4 py-[6px] text-[9px] text-white transition-colors hover:bg-[#333]"
          >
            Get Started
          </a>

          <a
            href="#preview"
            className="rounded-[2px] border border-[#d5d5d5] bg-white px-4 py-[6px] text-[9px] text-[#666] transition-colors hover:bg-[#f5f5f5]"
          >
            Learn More
          </a>
        </div>

        {/* Image placeholder */}
        <div
          id="preview"
          className="mt-3 flex aspect-[557/258] w-full max-w-[557px] items-center justify-center bg-[#d9d9d9]"
        >
          <span className="text-[8px] text-[#999]">
            IMAGE PLACEHOLDER
          </span>
        </div>
      </section>
    </main>
  );
}
