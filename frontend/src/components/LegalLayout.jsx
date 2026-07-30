export const LegalLayout = ({ title, children }) => (
  <div className="max-w-4xl mx-auto px-6 py-12 text-gray-800">
    <h1 className="text-4xl font-bold mb-8 border-b pb-4">{title}</h1>
    <div className="prose prose-lg">{children}</div>
  </div>
);