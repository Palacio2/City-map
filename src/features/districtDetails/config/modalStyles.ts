/** Round translucent button on top of the district photo. */
export const PHOTO_BUTTON_CLASSES = "bg-black/30 backdrop-blur-[var(--glass-blur)] border border-white/20 rounded-full flex items-center justify-center p-0 cursor-pointer transition-all duration-300 ease-out shrink-0 z-20 shadow-xs outline-hidden text-white relative after:content-[''] after:absolute after:-inset-2 hover:bg-black/50 hover:border-accent hover:text-accent hover:-translate-y-0.5 hover:shadow-md active:scale-95 active:bg-black/60 [&>svg]:block [&>svg]:drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] [&>svg]:stroke-[2.5px] [&>svg]:transition-all [&>svg]:duration-300 [&>svg]:ease-out w-10 h-10 md:w-[44px] md:h-[44px] [&>svg]:w-4 [&>svg]:h-4 md:[&>svg]:w-5 md:[&>svg]:h-5";

/** Must match the length of slideDownModal and slideDownMobile in client.css. */
export const MODAL_ANIMATION_MS = 400;
