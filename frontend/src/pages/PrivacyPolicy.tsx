import { Link } from "react-router-dom";

export const PrivacyPolicy = () => {
  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto space-y-6">
      <h1 className="text-3xl font-extrabold text-slate-900">Privacy Policy</h1>
      <p className="text-slate-600">
        Privacy Policy content pending client approval. This route is reserved
        for the official policy document.
      </p>
      <p className="text-sm text-slate-500">
        This page opens without affecting your loan enquiry form data.
      </p>
      <Link to="/" className="text-brand-primary font-medium hover:underline">
        Back to loan application
      </Link>
    </section>
  );
};
