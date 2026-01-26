const ContactsPage = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium text-gray-900">Contacts</h3>
        <button className="bg-blue-600 text-white px-3 py-2 rounded-md hover:bg-blue-700">
          Add Contact
        </button>
      </div>
      <div className="text-sm text-gray-600">No contacts yet.</div>
    </div>
  );
};

export default ContactsPage;