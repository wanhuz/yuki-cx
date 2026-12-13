export default function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <>
            <div className={`rounded-lg bg-white p-4 shadow-[0_1px_6px_rgba(0,0,0,0.08)] ${className}`}>
                {children}
            </div>
        </>
}