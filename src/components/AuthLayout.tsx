interface AuthLayoutProps {
  illustration: string;
  children: React.ReactNode;
}

const AuthLayout = ({ illustration, children }: AuthLayoutProps) => {
  return (
    <div className="min-h-screen flex max-w-7xl mx-auto">
      <div className="hidden lg:flex lg:w-1/2 items-center justify-center bg-muted/30 p-12">
        <img src={illustration} alt="Auth illustration" className="max-w-md w-full h-auto object-contain" />
      </div>
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md space-y-8">
          {/* Logo */}
          <div className="flex flex-col items-start gap-1">
            <div className="flex items-center gap-1 text-primary">
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                <circle cx="10" cy="10" r="4" fill="currentColor" />
                <circle cx="30" cy="10" r="4" fill="currentColor" />
                <circle cx="10" cy="30" r="4" fill="currentColor" />
                <circle cx="30" cy="30" r="4" fill="currentColor" />
                <rect x="18" y="4" width="4" height="32" rx="2" fill="currentColor" />
                <rect x="4" y="18" width="32" height="4" rx="2" fill="currentColor" />
              </svg>
            </div>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
