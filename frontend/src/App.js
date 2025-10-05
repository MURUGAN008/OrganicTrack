import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import QRCode from 'react-qr-code';
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { Textarea } from './components/ui/textarea';
import { Badge } from './components/ui/badge';
import { Separator } from './components/ui/separator';
import { Alert, AlertDescription } from './components/ui/alert';
import { useToast } from './hooks/use-toast';
import { Toaster } from './components/ui/toaster';
import { Leaf, Package, Truck, CheckCircle, Clock, Plus, Eye, ExternalLink, Download } from 'lucide-react';
import './App.css';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL ? `${process.env.REACT_APP_BACKEND_URL}/api` : 'http://localhost:8002';

// Header Component
function Header() {
  return (
    <header className="border-b border-green-200 bg-gradient-to-r from-green-50 to-emerald-50">
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="p-2 bg-green-600 rounded-lg group-hover:bg-green-700 transition-colors">
              <Leaf className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-green-800">OrganicTrack</h1>
              <p className="text-sm text-green-600">Blockchain Verified Organic Products</p>
            </div>
          </Link>
          <nav className="flex space-x-4">
            <Link to="/">
              <Button variant="ghost" className="text-green-700 hover:text-green-800 hover:bg-green-100">
                <Package className="h-4 w-4 mr-2" />
                Products
              </Button>
            </Link>
            <Link to="/add-product">
              <Button className="bg-green-600 hover:bg-green-700 text-white">
                <Plus className="h-4 w-4 mr-2" />
                Add Product
              </Button>
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}

// Status Badge Component
function StatusBadge({ status }) {
  const getStatusConfig = (status) => {
    switch (status?.toLowerCase()) {
      case 'harvested':
        return { color: 'bg-green-100 text-green-800', icon: Leaf };
      case 'shipped':
        return { color: 'bg-blue-100 text-blue-800', icon: Truck };
      case 'delivered':
        return { color: 'bg-purple-100 text-purple-800', icon: CheckCircle };
      default:
        return { color: 'bg-gray-100 text-gray-800', icon: Clock };
    }
  };

  const config = getStatusConfig(status);
  const StatusIcon = config.icon;

  return (
    <Badge className={`${config.color} flex items-center gap-1`}>
      <StatusIcon className="h-3 w-3" />
      {status || 'Unknown'}
    </Badge>
  );
}

// Add Product Form
function AddProductForm() {
  const [formData, setFormData] = useState({
    farmerName: '',
    farmLocation: '',
    productType: '',
    harvestDate: '',
    certificationId: '',
    quantity: '',
    farmerAddress: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await axios.post(`${API_BASE_URL}/add-product`, formData);
      
      if (response.data.success) {
        toast({
          title: "Product Added Successfully!",
          description: `Token ID: ${response.data.tokenId}. IPFS CID: ${response.data.ipfsCID}`,
        });
        navigate(`/product/${response.data.tokenId}`);
      } else {
        throw new Error('Failed to add product');
      }
    } catch (error) {
      console.error('Error adding product:', error);
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to add product. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-800">
            <Plus className="h-5 w-5" />
            Add New Organic Product
          </CardTitle>
          <CardDescription>
            Register your organic product on the blockchain for transparent tracking
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="farmerName">Farmer Name *</Label>
                <Input
                  data-testid="farmer-name-input"
                  id="farmerName"
                  name="farmerName"
                  value={formData.farmerName}
                  onChange={handleChange}
                  required
                  placeholder="Enter farmer name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="farmLocation">Farm Location</Label>
                <Input
                  data-testid="farm-location-input"
                  id="farmLocation"
                  name="farmLocation"
                  value={formData.farmLocation}
                  onChange={handleChange}
                  placeholder="City, State, Country"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="productType">Product Type *</Label>
                <Input
                  data-testid="product-type-input"
                  id="productType"
                  name="productType"
                  value={formData.productType}
                  onChange={handleChange}
                  required
                  placeholder="e.g., Organic Tomatoes"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="harvestDate">Harvest Date *</Label>
                <Input
                  data-testid="harvest-date-input"
                  id="harvestDate"
                  name="harvestDate"
                  type="date"
                  value={formData.harvestDate}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="certificationId">Certification ID</Label>
                <Input
                  data-testid="certification-id-input"
                  id="certificationId"
                  name="certificationId"
                  value={formData.certificationId}
                  onChange={handleChange}
                  placeholder="ORG-001"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="quantity">Quantity (kg) *</Label>
                <Input
                  data-testid="quantity-input"
                  id="quantity"
                  name="quantity"
                  type="number"
                  value={formData.quantity}
                  onChange={handleChange}
                  required
                  placeholder="100"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="farmerAddress">Farmer Wallet Address (Optional)</Label>
              <Input
                data-testid="farmer-address-input"
                id="farmerAddress"
                name="farmerAddress"
                value={formData.farmerAddress}
                onChange={handleChange}
                placeholder="0x742d35Cc6639C0532c9..."
              />
            </div>

            <Button 
              data-testid="submit-product-button"
              type="submit" 
              disabled={isSubmitting}
              className="w-full bg-green-600 hover:bg-green-700"
            >
              {isSubmitting ? (
                <>
                  <Clock className="h-4 w-4 mr-2 animate-spin" />
                  Adding Product...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Product to Blockchain
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

// Product List
function ProductList() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/products`);
      
      if (response.data.success) {
        setProducts(response.data.products);
      } else {
        throw new Error('Failed to fetch products');
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="h-3 bg-gray-200 rounded"></div>
                  <div className="h-3 bg-gray-200 rounded w-5/6"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Alert>
          <AlertDescription>
            Error loading products: {error}. Using demo data for now.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-green-800 mb-2">Tracked Products</h2>
        <p className="text-green-600">Blockchain-verified organic products with complete traceability</p>
      </div>

      {products.length === 0 ? (
        <div className="text-center py-16">
          <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2">No products found</h3>
          <p className="text-gray-500 mb-6">Start by adding your first organic product to the blockchain</p>
          <Link to="/add-product">
            <Button className="bg-green-600 hover:bg-green-700">
              <Plus className="h-4 w-4 mr-2" />
              Add First Product
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <Card key={product.tokenId} className="hover:shadow-lg transition-shadow border-green-200">
              <CardHeader>
                <CardTitle className="text-green-800 flex items-center justify-between">
                  <span className="truncate">{product.productType}</span>
                  <StatusBadge status={product.status} />
                </CardTitle>
                <CardDescription className="flex items-center gap-2">
                  <Leaf className="h-4 w-4 text-green-500" />
                  by {product.farmerName}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Location:</span>
                    <span className="font-medium">{product.farmLocation || 'Not specified'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Harvest Date:</span>
                    <span className="font-medium">{product.harvestDate}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Quantity:</span>
                    <span className="font-medium">{product.quantity} kg</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Token ID:</span>
                    <Badge variant="outline" className="text-xs">#{product.tokenId}</Badge>
                  </div>
                  
                  <Separator />
                  
                  <div className="flex gap-2">
                    <Link to={`/product/${product.tokenId}`} className="flex-1">
                      <Button data-testid={`view-product-${product.tokenId}`} variant="outline" className="w-full text-green-700 border-green-200 hover:bg-green-50">
                        <Eye className="h-4 w-4 mr-2" />
                        View Details
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// Product Detail View
function ProductDetail({ tokenId }) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchProduct();
  }, [tokenId]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/product/${tokenId}`);
      
      if (response.data.success) {
        setProduct(response.data.product);
      } else {
        throw new Error('Product not found');
      }
    } catch (error) {
      console.error('Error fetching product:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="animate-pulse">
          <CardHeader>
            <div className="h-6 bg-gray-200 rounded w-1/3"></div>
            <div className="h-4 bg-gray-200 rounded w-1/4"></div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="h-4 bg-gray-200 rounded"></div>
                ))}
              </div>
              <div className="h-48 bg-gray-200 rounded"></div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Alert>
          <AlertDescription>
            {error || 'Product not found'}
          </AlertDescription>
        </Alert>
        <Link to="/" className="inline-block mt-4">
          <Button variant="outline">
            ← Back to Products
          </Button>
        </Link>
      </div>
    );
  }

  const productUrl = `${window.location.origin}/product/${product.tokenId}`;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <Link to="/">
          <Button variant="outline" className="mb-4">
            ← Back to Products
          </Button>
        </Link>
      </div>

      <Card className="border-green-200">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl text-green-800 flex items-center gap-2">
                <Leaf className="h-6 w-6" />
                {product.productType}
              </CardTitle>
              <CardDescription className="text-lg">
                Organic product by {product.farmerName}
              </CardDescription>
            </div>
            <StatusBadge status={product.status} />
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Product Information */}
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-green-800 mb-4">Product Information</h3>
                <div className="space-y-3">
                  <div className="flex justify-between p-3 bg-green-50 rounded-lg">
                    <span className="font-medium text-gray-700">Farmer:</span>
                    <span className="text-green-800">{product.farmerName}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-green-50 rounded-lg">
                    <span className="font-medium text-gray-700">Farm Location:</span>
                    <span className="text-green-800">{product.farmLocation || 'Not specified'}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-green-50 rounded-lg">
                    <span className="font-medium text-gray-700">Harvest Date:</span>
                    <span className="text-green-800">{product.harvestDate}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-green-50 rounded-lg">
                    <span className="font-medium text-gray-700">Quantity:</span>
                    <span className="text-green-800">{product.quantity} kg</span>
                  </div>
                  <div className="flex justify-between p-3 bg-green-50 rounded-lg">
                    <span className="font-medium text-gray-700">Certification ID:</span>
                    <span className="text-green-800">{product.certificationId || 'Pending'}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-green-50 rounded-lg">
                    <span className="font-medium text-gray-700">Status:</span>
                    <StatusBadge status={product.status} />
                  </div>
                </div>
              </div>

              {/* Blockchain Information */}
              <div>
                <h3 className="text-lg font-semibold text-green-800 mb-4">Blockchain Information</h3>
                <div className="space-y-3">
                  <div className="flex justify-between p-3 bg-blue-50 rounded-lg">
                    <span className="font-medium text-gray-700">Token ID:</span>
                    <Badge variant="outline">#{product.tokenId}</Badge>
                  </div>
                  {product.tokenURI && (
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <span className="font-medium text-gray-700 block mb-2">Token URI:</span>
                      <div className="flex items-center gap-2">
                        <code className="text-xs bg-gray-100 p-1 rounded flex-1 truncate">
                          {product.tokenURI}
                        </code>
                        {product.tokenURI.startsWith('ipfs://') && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              const ipfsHash = product.tokenURI.replace('ipfs://', '');
                              window.open(`https://gateway.lighthouse.storage/ipfs/${ipfsHash}`, '_blank');
                            }}
                          >
                            <ExternalLink className="h-3 w-3" />
                          </Button>
                        )}
                      </div>
                    </div>
                  )}
                  <div className="flex justify-between p-3 bg-blue-50 rounded-lg">
                    <span className="font-medium text-gray-700">Timestamp:</span>
                    <span className="text-blue-800">
                      {new Date(parseInt(product.timestamp) * 1000).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* QR Code and Actions */}
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-green-800 mb-4">Product QR Code</h3>
                <div className="flex flex-col items-center p-6 bg-white border-2 border-gray-200 rounded-lg">
                  <QRCode
                    data-testid="product-qr-code"
                    value={productUrl}
                    size={200}
                    level="M"
                    includeMargin={true}
                  />
                  <p className="text-sm text-gray-600 mt-4 text-center">
                    Scan to view product details
                  </p>
                  <div className="flex gap-2 mt-4 w-full">
                    <Button
                      data-testid="copy-url-button"
                      variant="outline"
                      className="flex-1"
                      onClick={() => {
                        navigator.clipboard.writeText(productUrl);
                      }}
                    >
                      Copy URL
                    </Button>
                    <Button
                      data-testid="download-qr-button"
                      variant="outline"
                      className="flex-1"
                      onClick={() => {
                        // Simple download functionality
                        const canvas = document.querySelector('canvas');
                        if (canvas) {
                          const link = document.createElement('a');
                          link.download = `product-${product.tokenId}-qr.png`;
                          link.href = canvas.toDataURL();
                          link.click();
                        }
                      }}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </div>
                </div>
              </div>

              {/* Product History */}
              <div>
                <h3 className="text-lg font-semibold text-green-800 mb-4">Product Journey</h3>
                <div className="space-y-3">
                  <div className="flex items-center p-3 bg-green-100 rounded-lg">
                    <CheckCircle className="h-5 w-5 text-green-600 mr-3" />
                    <div>
                      <div className="font-medium text-green-800">Product Registered</div>
                      <div className="text-sm text-green-600">Added to blockchain</div>
                    </div>
                  </div>
                  <div className="flex items-center p-3 bg-green-100 rounded-lg">
                    <Leaf className="h-5 w-5 text-green-600 mr-3" />
                    <div>
                      <div className="font-medium text-green-800">Harvested</div>
                      <div className="text-sm text-green-600">{product.harvestDate}</div>
                    </div>
                  </div>
                  {product.status !== 'Harvested' && (
                    <div className="flex items-center p-3 bg-blue-100 rounded-lg">
                      <Truck className="h-5 w-5 text-blue-600 mr-3" />
                      <div>
                        <div className="font-medium text-blue-800">In Transit</div>
                        <div className="text-sm text-blue-600">Product is being shipped</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Main App Component
function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
        <Header />
        <main>
          <Routes>
            <Route path="/" element={<ProductList />} />
            <Route path="/add-product" element={<AddProductForm />} />
            <Route 
              path="/product/:tokenId" 
              element={<ProductDetailWrapper />} 
            />
          </Routes>
        </main>
        <Toaster />
      </div>
    </Router>
  );
}

// Wrapper for product detail to extract tokenId from URL params
function ProductDetailWrapper() {
  const navigate = useNavigate();
  const tokenId = window.location.pathname.split('/').pop();
  
  if (!tokenId) {
    navigate('/');
    return null;
  }
  
  return <ProductDetail tokenId={tokenId} />;
}

export default App;