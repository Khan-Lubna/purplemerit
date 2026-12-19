export function AuthBackground() {
    return (
        <>
            {/* Blurred landing page background */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 select-none"
            >
                <div className="absolute inset-0 bg-[#fafafa]">
                    <header className="flex h-12 items-center justify-between border-b border-gray-200 bg-white px-8">
                        <div className="h-4 w-16 bg-gray-300" />
                        <div className="flex gap-6">
                            <span className="text-xs text-gray-400">Nav 1</span>
                            <span className="text-xs text-gray-400">Nav 2</span>
                            <span className="text-xs text-gray-400">Nav 3</span>
                            <span className="text-xs text-gray-400">Nav 4</span>
                        </div>
                        <div className="h-6 w-24 rounded bg-gray-300" />
                    </header>

                    <section className="mx-auto flex max-w-3xl flex-col items-center pt-16">
                        <div className="mb-5 h-3 w-36 bg-gray-200" />
                        <div className="mb-3 h-8 w-96 max-w-full bg-gray-200" />
                        <div className="mb-2 h-3 w-80 max-w-full bg-gray-200" />
                        <div className="mb-8 h-3 w-64 max-w-full bg-gray-200" />
                        <div className="h-80 w-full max-w-3xl bg-gray-200" />
                    </section>
                </div>
            </div>

            {/* Overlay */}
            <div
                aria-hidden="true"
                className="absolute inset-0 bg-white/65 backdrop-blur-[5px]"
            />
        </>
    );
}
