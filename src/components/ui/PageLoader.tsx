import Image from 'next/image';

interface PageLoaderProps {
  fullScreen?: boolean;
  message?: string;
}

export default function PageLoader({ fullScreen = true, message }: PageLoaderProps) {
  return (
    <div className={`flex flex-col items-center justify-center gap-4 ${fullScreen ? 'min-h-screen' : 'min-h-[60vh]'}`}>
      {/* Animated logo with pulse effect */}
      <div className="relative">
        <div className="absolute inset-0 bg-emerald-500/20 rounded-full animate-ping"></div>
        <div className="relative w-20 h-20 rounded-full overflow-hidden ring-4 ring-emerald-500/30 ring-offset-4 animate-pulse">
          <Image 
            src="/assets/mobile_village.jfif" 
            alt="Mobile Village" 
            width={80} 
            height={80}
            className="w-full h-full object-cover"
            unoptimized
          />
        </div>
      </div>

      {/* Spinner dots */}
      <div className="flex gap-2">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-2.5 h-2.5 bg-emerald-600 rounded-full animate-bounce"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>

      {/* Loading text */}
      <div className="text-center space-y-1">
        <p className="text-lg font-bold text-gray-900">
          Mobile<span className="text-emerald-600">Village</span>
        </p>
        {message && (
          <p className="text-sm text-gray-500">{message}</p>
        )}
      </div>
    </div>
  );
}
