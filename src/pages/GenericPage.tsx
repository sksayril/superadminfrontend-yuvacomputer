interface GenericPageProps {
  title: string;
  description: string;
}

export default function GenericPage({ title, description }: GenericPageProps) {
  return (
    <div className="p-6">
      <div className="bg-white rounded-xl shadow-sm p-12 text-center">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">{title}</h1>
        <p className="text-gray-600 mb-8">{description}</p>
        <div className="inline-block p-8 bg-gray-100 rounded-lg">
          <p className="text-gray-500">This page is under construction</p>
        </div>
      </div>
    </div>
  );
}
