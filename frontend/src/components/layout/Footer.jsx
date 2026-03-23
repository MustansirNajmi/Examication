const Footer = () => {
  return (
    <footer className="border-t bg-white">
      <div className="px-6 py-6 flex flex-col md:flex-row items-center justify-between gap-3 text-sm text-gray-600">

        <p>
          © {new Date().getFullYear()} Examication. All rights reserved.
        </p>

        <div className="flex gap-6">
          <a href="/contact" className="hover:text-gray-900">
            Privacy Policy
          </a>
          <a href="/contribute" className="hover:text-gray-900">
            Terms of Service
          </a>
          <a href="/about" className="hover:text-gray-900">
            Documentation
          </a>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
