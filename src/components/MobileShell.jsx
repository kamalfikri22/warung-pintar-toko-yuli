/**
 * Centers the mobile-first app (~390px-430px) with a subtle frame shadow on desktop viewports.
 */
export default function MobileShell({ children }) {
  return (
    <div className="min-h-dvh w-full bg-[#EAE4D8] flex justify-center">
      <div className="w-full max-w-[430px] min-h-dvh bg-[#FBF7EE] text-[#1F2421] shadow-[0_12px_40px_rgba(31,36,33,0.10)] relative flex flex-col">
        {children}
      </div>
    </div>
  );
}
