import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Edit,
  Lock,
  Unlock,
  Trash2,
  HardDrive,
  Search,
  X,
  MapPin,
  Phone,
  Building2,
  Users,
  Navigation,
  Trash,
} from 'lucide-react';
import {
  branchAPI,
  Branch,
  CreateBranchRequest,
  UpdateBranchRequest,
  BranchAddress,
} from '../api';

export default function Branches() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);
  const [formData, setFormData] = useState<CreateBranchRequest>({
    name: '',
    code: '',
    addresses: [],
    contactNumber: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    loadBranches();
  }, []);

  const loadBranches = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await branchAPI.listBranches();
      if (response.success) {
        setBranches(response.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load branches');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setSelectedBranch(null);
    setFormData({
      name: '',
      code: '',
      addresses: [
        {
          areaname: '',
          city: '',
          pincode: '',
          location: {
            latitude: 0,
            longitude: 0,
          },
        },
      ],
      contactNumber: '',
    });
    setShowModal(true);
    setError(null);
    setSuccess(null);
  };

  const handleEdit = (branch: Branch) => {
    setSelectedBranch(branch);
    setFormData({
      name: branch.name,
      code: branch.code,
      addresses: branch.addresses,
      contactNumber: branch.contactNumber,
    });
    setShowModal(true);
    setError(null);
    setSuccess(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // Validate addresses for new branch
    if (!selectedBranch) {
      const validAddresses = formData.addresses.filter(
        (addr) =>
          addr.areaname.trim() &&
          addr.city.trim() &&
          addr.pincode.trim() &&
          addr.location.latitude !== 0 &&
          addr.location.longitude !== 0
      );

      if (validAddresses.length === 0) {
        setError('At least one complete address is required');
        return;
      }

      // Use only valid addresses
      formData.addresses = validAddresses;
    }

    setLoading(true);

    try {
      if (selectedBranch) {
        // Update
        const updateData: UpdateBranchRequest = {
          name: formData.name,
          contactNumber: formData.contactNumber,
        };
        await branchAPI.updateBranch(selectedBranch._id, updateData);
        setSuccess('Branch updated successfully');
      } else {
        // Create
        await branchAPI.createBranch(formData);
        setSuccess('Branch created successfully');
      }
      setShowModal(false);
      loadBranches();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const addAddress = () => {
    setFormData({
      ...formData,
      addresses: [
        ...formData.addresses,
        {
          areaname: '',
          city: '',
          pincode: '',
          location: {
            latitude: 0,
            longitude: 0,
          },
        },
      ],
    });
  };

  const removeAddress = (index: number) => {
    if (formData.addresses.length > 1) {
      const newAddresses = formData.addresses.filter((_, i) => i !== index);
      setFormData({ ...formData, addresses: newAddresses });
    } else {
      setError('At least one address is required');
    }
  };

  const updateAddress = (index: number, field: keyof BranchAddress, value: any) => {
    const newAddresses = [...formData.addresses];
    if (field === 'location') {
      newAddresses[index].location = value;
    } else {
      (newAddresses[index] as any)[field] = value;
    }
    setFormData({ ...formData, addresses: newAddresses });
  };

  const getCurrentLocation = (index: number) => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      return;
    }

    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        updateAddress(index, 'location', {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setLoading(false);
        setSuccess('Location retrieved successfully');
        setTimeout(() => setSuccess(null), 2000);
      },
      (error) => {
        setError(`Failed to get location: ${error.message}`);
        setLoading(false);
      }
    );
  };

  const handleLock = async (branch: Branch) => {
    if (!window.confirm(`Are you sure you want to lock "${branch.name}"?`)) return;
    
    setLoading(true);
    try {
      await branchAPI.lockBranch(branch._id);
      setSuccess('Branch locked successfully');
      loadBranches();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to lock branch');
    } finally {
      setLoading(false);
    }
  };

  const handleUnlock = async (branch: Branch) => {
    if (!window.confirm(`Are you sure you want to unlock "${branch.name}"?`)) return;
    
    setLoading(true);
    try {
      await branchAPI.unlockBranch(branch._id);
      setSuccess('Branch unlocked successfully');
      loadBranches();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to unlock branch');
    } finally {
      setLoading(false);
    }
  };

  const handleSoftDelete = async (branch: Branch) => {
    if (!window.confirm(`Are you sure you want to soft delete "${branch.name}"?`)) return;
    
    setLoading(true);
    try {
      await branchAPI.softDeleteBranch(branch._id);
      setSuccess('Branch soft deleted successfully');
      loadBranches();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete branch');
    } finally {
      setLoading(false);
    }
  };

  const handleHardDelete = async (branch: Branch) => {
    if (!window.confirm(`Are you sure you want to PERMANENTLY delete "${branch.name}"? This action cannot be undone!`)) return;
    
    setLoading(true);
    try {
      await branchAPI.deleteBranch(branch._id);
      setSuccess('Branch deleted permanently');
      setShowDeleteModal(false);
      setSelectedBranch(null);
      loadBranches();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete branch');
    } finally {
      setLoading(false);
    }
  };

  const filteredBranches = branches.filter(
    (branch) =>
      branch.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      branch.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      branch.contactNumber.includes(searchTerm)
  );

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Building2 className="w-6 h-6" />
            Branch Management
          </h1>
          <p className="text-gray-600 mt-1">Manage all branches and their settings</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/branch-admins"
            className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
          >
            <Users className="w-5 h-5" />
            Branch Admins
          </Link>
          <button
            onClick={handleCreate}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Create Branch
          </button>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center justify-between">
          <p className="text-red-600">{error}</p>
          <button onClick={() => setError(null)} className="text-red-600 hover:text-red-800">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {success && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center justify-between">
          <p className="text-green-600">{success}</p>
          <button onClick={() => setSuccess(null)} className="text-green-600 hover:text-green-800">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Search */}
      <div className="mb-6">
        <div className="relative">
          <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search branches by name, code, or contact..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Branches Table */}
      {loading && !branches.length ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-gray-600">Loading branches...</p>
        </div>
      ) : filteredBranches.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow">
          <Building2 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No branches found</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Branch
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Code
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Contact
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Addresses
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredBranches.map((branch) => (
                  <tr key={branch._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{branch.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-600">{branch.code}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Phone className="w-4 h-4" />
                        {branch.contactNumber}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-600">
                        {branch.addresses.length > 0 ? (
                          <div className="space-y-1">
                            {branch.addresses.slice(0, 2).map((addr, idx) => (
                              <div key={idx} className="flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                <span className="text-xs">
                                  {addr.areaname}, {addr.city}
                                </span>
                              </div>
                            ))}
                            {branch.addresses.length > 2 && (
                              <span className="text-xs text-gray-400">
                                +{branch.addresses.length - 2} more
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-gray-400">No addresses</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded-full ${
                          branch.status === 'ACTIVE'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {branch.status}
                      </span>
                      {branch.isDeleted && (
                        <span className="ml-2 px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800">
                          Deleted
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleEdit(branch)}
                          className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        {branch.status === 'ACTIVE' ? (
                          <button
                            onClick={() => handleLock(branch)}
                            className="text-yellow-600 hover:text-yellow-900 p-1 rounded hover:bg-yellow-50"
                            title="Lock"
                          >
                            <Lock className="w-4 h-4" />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleUnlock(branch)}
                            className="text-green-600 hover:text-green-900 p-1 rounded hover:bg-green-50"
                            title="Unlock"
                          >
                            <Unlock className="w-4 h-4" />
                          </button>
                        )}
                        {!branch.isDeleted && (
                          <button
                            onClick={() => handleSoftDelete(branch)}
                            className="text-orange-600 hover:text-orange-900 p-1 rounded hover:bg-orange-50"
                            title="Soft Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setSelectedBranch(branch);
                            setShowDeleteModal(true);
                          }}
                          className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50"
                          title="Hard Delete"
                        >
                          <HardDrive className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-800">
                {selectedBranch ? 'Edit Branch' : 'Create New Branch'}
              </h2>
            </div>
            {error && (
              <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            )}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Branch Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Branch Code *
                </label>
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                  disabled={!!selectedBranch}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contact Number *
                </label>
                <input
                  type="tel"
                  value={formData.contactNumber}
                  onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              {/* Addresses Section */}
              {!selectedBranch && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="block text-sm font-medium text-gray-700">
                      Addresses * (At least one required)
                    </label>
                    <button
                      type="button"
                      onClick={addAddress}
                      className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800"
                    >
                      <Plus className="w-4 h-4" />
                      Add Address
                    </button>
                  </div>
                  <div className="space-y-4">
                    {formData.addresses.map((address, index) => (
                      <div
                        key={index}
                        className="border border-gray-300 rounded-lg p-4 bg-gray-50"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-sm font-medium text-gray-700">
                            Address {index + 1}
                          </span>
                          {formData.addresses.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeAddress(index)}
                              className="text-red-600 hover:text-red-800"
                            >
                              <Trash className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">
                              Area Name *
                            </label>
                            <input
                              type="text"
                              value={address.areaname}
                              onChange={(e) =>
                                updateAddress(index, 'areaname', e.target.value)
                              }
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                              placeholder="e.g., Salt Lake Sector 2"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">
                              City *
                            </label>
                            <input
                              type="text"
                              value={address.city}
                              onChange={(e) => updateAddress(index, 'city', e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                              placeholder="e.g., Kolkata"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">
                              Pincode *
                            </label>
                            <input
                              type="text"
                              value={address.pincode}
                              onChange={(e) =>
                                updateAddress(index, 'pincode', e.target.value)
                              }
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                              placeholder="e.g., 700091"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">
                              Location (Lat, Lng) *
                            </label>
                            <div className="flex gap-2">
                              <input
                                type="number"
                                step="any"
                                value={address.location.latitude || ''}
                                onChange={(e) =>
                                  updateAddress(index, 'location', {
                                    ...address.location,
                                    latitude: parseFloat(e.target.value) || 0,
                                  })
                                }
                                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                                placeholder="Latitude"
                                required
                              />
                              <input
                                type="number"
                                step="any"
                                value={address.location.longitude || ''}
                                onChange={(e) =>
                                  updateAddress(index, 'location', {
                                    ...address.location,
                                    longitude: parseFloat(e.target.value) || 0,
                                  })
                                }
                                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                                placeholder="Longitude"
                                required
                              />
                              <button
                                type="button"
                                onClick={() => getCurrentLocation(index)}
                                disabled={loading}
                                className="px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 flex items-center gap-1"
                                title="Get current location"
                              >
                                <Navigation className="w-4 h-4" />
                              </button>
                            </div>
                            {address.location.latitude !== 0 &&
                              address.location.longitude !== 0 && (
                                <p className="text-xs text-green-600 mt-1">
                                  ✓ Location set: {address.location.latitude.toFixed(6)},{' '}
                                  {address.location.longitude.toFixed(6)}
                                </p>
                              )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  {loading ? 'Saving...' : selectedBranch ? 'Update Branch' : 'Create Branch'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Hard Delete Confirmation Modal */}
      {showDeleteModal && selectedBranch && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <h2 className="text-xl font-bold text-red-600 mb-4">Permanent Delete</h2>
              <p className="text-gray-700 mb-6">
                Are you sure you want to permanently delete <strong>{selectedBranch.name}</strong>? 
                This action cannot be undone!
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => handleHardDelete(selectedBranch)}
                  disabled={loading}
                  className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                >
                  {loading ? 'Deleting...' : 'Delete Permanently'}
                </button>
                <button
                  onClick={() => {
                    setShowDeleteModal(false);
                    setSelectedBranch(null);
                  }}
                  className="flex-1 bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
