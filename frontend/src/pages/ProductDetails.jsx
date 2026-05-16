import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { MapPin, User, Package, ArrowLeft, ShieldCheck, Star, MessageSquare, AlertCircle, Edit, Trash2, ChevronLeft, ChevronRight, MoreVertical, Edit2, Trash } from "lucide-react";
import Alert from "../components/Alert";

function ProductDetails() {
  const [notification, setNotification] = useState(null);
  const { id } = useParams();
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("user"));

  const [crop, setCrop] = useState(null);
  const [reviewData, setReviewData] = useState({
    reviews: [],
    avgRating: 0,
    numReviews: 0,
  });
  const [loading, setLoading] = useState(true);

  // States for Checkout and Review
  const [quantity, setQuantity] = useState(1);
  const [deliveryType, setDeliveryType] = useState("Self-Pickup");
  const [address, setAddress] = useState("");
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [isProcessing, setIsProcessing] = useState(false);

  // Carousel State
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Review Form & Edit States
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState("");

  // Track which review is being edited and which menu is open
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [activeMenu, setActiveMenu] = useState(null);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const formatDate = (dateString) => {
    if (!dateString) return "Recently";
    const options = { day: "numeric", month: "short", year: "numeric" };
    return new Date(dateString).toLocaleDateString("en-US", options);
  };

  const fetchData = async () => {
    try {
      const cropRes = await axios.get(`${API_URL}/api/crops/${id}`);
      const cropData = cropRes.data.crop;
      setCrop(cropData);

      const sortedReviews = cropData.reviews
        ? [...cropData.reviews].sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
        )
        : [];

      setReviewData({
        reviews: sortedReviews,
        avgRating: cropData.avgRating || 0,
        numReviews: cropData.numReviews || 0,
      });

    } catch (error) {
      console.error("Failed to load data:", error);
      setNotification({ type: "error", message: "Failed to load product details." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const isOwner = currentUser && crop && currentUser._id === crop.farmer?._id;
  const isBuyer = currentUser && currentUser.role === "Buyer";

  const nextImage = () => {
    if (crop?.images?.length > 1) {
      setCurrentImageIndex((prev) => (prev + 1) % crop.images.length);
    }
  };

  const prevImage = () => {
    if (crop?.images?.length > 1) {
      setCurrentImageIndex((prev) => (prev - 1 + crop.images.length) % crop.images.length);
    }
  };

  const handleFinalCheckout = () => {
    if (quantity > crop.stockAvailable) {
      return setNotification({ type: "warning", message: `Only ${crop.stockAvailable} ${crop.unit} available!` });
    }

    if (deliveryType === "Home Delivery" && !address.trim()) {
      return setNotification({ type: "warning", message: "Please enter your delivery address! 🏠" });
    }

    setIsProcessing(true);

    // Simulate payment processing / network delay
    setTimeout(async () => {
      try {
        const response = await axios.post(
          `${API_URL}/api/orders/place`,
          {
            cropId: crop._id,
            quantityOrdered: quantity,
            deliveryType,
            address: deliveryType === "Home Delivery" ? address : "Self-Pickup",
          },
          { withCredentials: true },
        );

        setIsProcessing(false);
        setShowPaymentModal(false);

        setNotification({
          type: "success",
          message: `✅ ${paymentMethod === "Online" ? "Payment Successful! " : ""}${response.data.message}. Redirecting...`
        });

        // Wait for user to read success message before redirecting
        setTimeout(() => navigate("/my-orders"), 2000);

      } catch (error) {
        setIsProcessing(false);
        setNotification({
          type: "error",
          message: error.response?.data?.message || "Failed to place order."
        });
      }
    }, 1500);
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      setReviewError("Please select at least 1 star before submitting.");
      return;
    }
    setReviewSubmitting(true);
    setReviewError(""); // Clear previous errors

    try {
      if (editingReviewId) {
        await axios.put(
          `${API_URL}/api/crops/${id}/reviews/${editingReviewId}`,
          { rating, comment },
          { withCredentials: true }
        );
        setNotification({ type: "success", message: "Review updated successfully! ⭐" });
      } else {
        await axios.post(
          `${API_URL}/api/crops/${id}/reviews`,
          { rating, comment },
          { withCredentials: true }
        );
        setNotification({ type: "success", message: "Review added successfully! ⭐" });
      }

      setComment("");
      setRating(0);
      setHoverRating(0);
      setEditingReviewId(null);
      fetchData(); // Refresh data to get new reviews and updated averages
    } catch (error) {
      setReviewError(error.response?.data?.message || "Failed to submit review.");
    } finally {
      setReviewSubmitting(false);
    }
  };

  const handleEditClick = (review) => {
    setRating(review.rating);
    setComment(review.comment);
    setEditingReviewId(review._id);
    setActiveMenu(null);
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  };

  const handleDeleteReview = async (reviewId) => {
    // Standard confirm is okay here, but a modal is always better UX
    if (!window.confirm("Are you sure you want to delete your review?")) return;

    try {
      await axios.delete(`${API_URL}/api/crops/${id}/reviews/${reviewId}`, {
        withCredentials: true,
      });
      setNotification({ type: "success", message: "Review deleted successfully! 🗑️" });

      // Optimistically remove review from UI without fetching everything again immediately
      setReviewData(prev => ({
        ...prev,
        reviews: prev.reviews.filter(r => r._id !== reviewId)
      }));

      // Fetch in background to update averages
      fetchData();
    } catch (error) {
      setNotification({ type: "error", message: "Failed to delete review." });
    }
  };

  const handleDeleteCrop = async () => {
    if (window.confirm("Are you sure you want to delete this product? This action cannot be undone.")) {
      try {
        await axios.delete(`${API_URL}/api/crops/${id}`, {
          withCredentials: true,
        });
        setNotification({
          type: "success",
          message: "Product deleted successfully! 🗑️ Redirecting...",
        });
        setTimeout(() => navigate("/products"), 2000);
      } catch (error) {
        setNotification({
          type: "error",
          message: "Failed to delete the product. Please try again.",
        });
      }
    }
  };

  if (loading)
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-green-600"></div>
      </div>
    );

  if (!crop)
    return (
      <div className="text-center flex flex-col items-center justify-center p-20 min-h-[50vh]">
        <Package size={64} className="text-gray-300 mb-4" />
        <h2 className="text-2xl font-black text-gray-800 mb-2">Product not found!</h2>
        <p className="text-gray-500 mb-6">The product you are looking for has been removed or doesn't exist.</p>
        <button onClick={() => navigate('/products')} className="bg-green-600 text-white px-6 py-3 rounded-xl font-bold">Browse Products</button>
      </div>
    );

  return (
    <>
      {notification && (
        <Alert
          type={notification.type}
          message={notification.message}
          onClose={() => setNotification(null)}
        />
      )}

      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 relative">
        <div className="max-w-5xl mx-auto space-y-8">

          {/* PRODUCT INFO CARD */}
          <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden flex flex-col md:flex-row relative z-10">

            <div className="md:w-1/2 relative group overflow-hidden flex justify-center items-center bg-gray-900 min-h-[400px]">
              <div
                className="absolute inset-0 bg-cover bg-center blur-2xl opacity-50 scale-110"
                style={{
                  backgroundImage: `url(${crop.images?.[currentImageIndex] || "https://images.unsplash.com/photo-1592924357228-91a4daadcfea"})`
                }}
              ></div>

              <img
                src={crop.images?.[currentImageIndex] || "https://images.unsplash.com/photo-1592924357228-91a4daadcfea"}
                alt={`${crop.title} - Image ${currentImageIndex + 1}`}
                className="relative z-10 w-full h-full max-h-[500px] object-contain transition-opacity duration-300 drop-shadow-2xl"
              />

              <div className="absolute top-4 left-4 bg-white/90 px-4 py-1.5 rounded-full text-xs font-bold text-green-700 uppercase z-20 shadow-sm">
                {crop.category}
              </div>

              {crop.images?.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-green-900 p-2 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300 z-20 hover:scale-110"
                  >
                    <ChevronLeft size={24} />
                  </button>

                  <button
                    onClick={nextImage}
                    className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-green-900 p-2 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300 z-20 hover:scale-110"
                  >
                    <ChevronRight size={24} />
                  </button>

                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-20">
                    {crop.images.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setCurrentImageIndex(idx)}
                        className={`w-2.5 h-2.5 rounded-full transition-all duration-300 shadow-sm ${currentImageIndex === idx ? "bg-green-600 scale-125" : "bg-white/70 hover:bg-white"
                          }`}
                        aria-label={`Go to slide ${idx + 1}`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            <div className="md:w-1/2 p-8 lg:p-12 flex flex-col">
              <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-gray-500 hover:text-green-600 font-semibold text-sm mb-6 w-fit"
              >
                <ArrowLeft size={16} /> Back
              </button>
              <h1 className="text-3xl font-extrabold text-gray-900 mb-2">
                {crop.title}
              </h1>

              <div className="flex items-center gap-2 mb-4">
                <div className="flex text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={18}
                      fill={i < Math.round(reviewData.avgRating || 0) ? "currentColor" : "none"}
                    />
                  ))}
                </div>
                <span className="text-sm font-semibold text-gray-500">
                  {reviewData.avgRating || 0} ({reviewData.numReviews || 0} Reviews)
                </span>
              </div>

              <p className="text-gray-500 text-sm leading-relaxed mb-6">
                {crop.description}
              </p>
              <div className="flex items-end gap-2 mb-8">
                <span className="text-4xl font-black text-green-600">
                  ₹{crop.price}
                </span>
                <span className="text-lg text-gray-400 pb-1">
                  / {crop.unit}
                </span>
              </div>

              <div className="bg-gray-50 rounded-2xl p-5 mb-8 border border-gray-100 space-y-3">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                  <ShieldCheck size={14} className="text-green-500" /> Information
                </h3>
                <p className="flex items-center gap-3 text-sm text-gray-700">
                  <span className="bg-green-100 p-1.5 rounded-lg">
                    <User size={16} className="text-green-700" />
                  </span>
                  <span className="font-semibold text-gray-900">
                    {crop.farmer?.name || "Verified Farmer"}
                  </span>
                </p>
                <p className="flex items-center gap-3 text-sm text-gray-700">
                  <span className="bg-green-100 p-1.5 rounded-lg">
                    <MapPin size={16} className="text-green-700" />
                  </span>
                  <span className="font-semibold text-gray-900">
                    {crop.farmer?.address || 'Farm Address'}
                  </span>
                </p>
                <p className="flex items-center gap-3 text-sm text-gray-700">
                  <span className="bg-orange-100 p-1.5 rounded-lg">
                    <Package size={16} className="text-orange-700" />
                  </span>
                  <span>
                    Available Stock: <span className="font-bold text-gray-900">{crop.stockAvailable} {crop.unit}</span>
                  </span>
                </p>
              </div>

              <div className="mt-auto">
                {isBuyer && (
                  <div className="space-y-5 border-t pt-6">
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                      Quantity ({crop.unit})
                    </label>
                    <input
                      type="number"
                      min="1"
                      max={crop.stockAvailable}
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl border border-gray-200 outline-none font-semibold"
                    />
                    <button
                      onClick={() => setShowPaymentModal(true)}
                      disabled={crop.stockAvailable < 1}
                      className="w-full font-bold py-4 rounded-xl transition-all text-white bg-green-600 hover:bg-green-700 shadow-lg disabled:bg-gray-400 disabled:shadow-none hover:-translate-y-0.5 disabled:hover:translate-y-0"
                    >
                      {crop.stockAvailable < 1 ? "Out of Stock" : "Proceed to Checkout"}
                    </button>
                  </div>
                )}
                {isOwner && (
                  <div className="flex gap-4 border-t pt-6">
                    <button
                      onClick={() => navigate(`/edit-product/${crop._id}`)}
                      className="flex-1 flex justify-center items-center gap-2 bg-blue-50 text-blue-700 font-bold py-4 rounded-xl hover:bg-blue-100 transition-all"
                    >
                      <Edit size={18} /> Edit
                    </button>
                    <button
                      onClick={handleDeleteCrop}
                      className="flex-1 flex justify-center items-center gap-2 bg-red-50 text-red-600 font-bold py-4 rounded-xl hover:bg-red-100 transition-all"
                    >
                      <Trash2 size={18} /> Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* REVIEWS SECTION */}
          <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8 lg:p-12">
            <div className="flex items-center gap-3 mb-8">
              <MessageSquare className="text-green-600" size={28} />
              <h2 className="text-2xl font-extrabold text-gray-900">
                Verified Buyer Reviews
              </h2>
            </div>

            <div className="grid md:grid-cols-2 gap-12">
              <div className="space-y-6">
                {!reviewData.reviews || reviewData.reviews.length === 0 ? (
                  <div className="bg-gray-50 rounded-2xl p-8 text-center border border-gray-100">
                    <Star size={40} className="mx-auto text-gray-300 mb-3" />
                    <p className="text-gray-500 font-medium">No reviews yet. Be the first to review!</p>
                  </div>
                ) : (
                  reviewData.reviews.map((review) => {
                    const isReviewAuthor = currentUser && (review.buyer === currentUser._id || review.buyer?._id === currentUser._id);

                    return (
                      <div
                        key={review._id}
                        className="bg-gray-50 p-5 rounded-2xl border border-gray-100 hover:shadow-md transition-shadow relative"
                      >
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex flex-col">
                            <h4 className="font-bold text-gray-900 flex items-center gap-1">
                              {review.name || "Buyer"} <ShieldCheck size={14} className="text-green-500" />
                            </h4>
                            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">
                              {formatDate(review.createdAt)} • Verified Purchase
                            </span>
                          </div>

                          {/* Stars and 3-Dot Menu */}
                          <div className="flex items-center gap-3">
                            <div className="flex text-yellow-400">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  size={14}
                                  fill={i < review.rating ? "currentColor" : "none"}
                                />
                              ))}
                            </div>

                            {isReviewAuthor && (
                              <div className="relative">
                                <button
                                  onClick={() => setActiveMenu(activeMenu === review._id ? null : review._id)}
                                  className="p-1 rounded-full hover:bg-gray-200 transition-colors"
                                >
                                  <MoreVertical size={16} className="text-gray-500" />
                                </button>

                                {activeMenu === review._id && (
                                  <div className="absolute right-0 mt-2 w-32 bg-white border border-gray-100 rounded-xl shadow-lg z-10 overflow-hidden">
                                    <button
                                      onClick={() => handleEditClick(review)}
                                      className="w-full text-left px-4 py-3 text-sm font-bold text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                    >
                                      <Edit2 size={14} /> Edit
                                    </button>
                                    <button
                                      onClick={() => {
                                        handleDeleteReview(review._id);
                                        setActiveMenu(null);
                                      }}
                                      className="w-full text-left px-4 py-3 text-sm font-bold text-red-600 hover:bg-red-50 flex items-center gap-2"
                                    >
                                      <Trash size={14} /> Delete
                                    </button>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                        <p className="text-gray-600 text-sm leading-relaxed italic">
                          "{review.comment}"
                        </p>
                      </div>
                    );
                  })
                )}
              </div>

              {/* REVIEW FORM */}
              {isBuyer ? (
                <div className="bg-green-50/50 p-6 rounded-2xl border border-green-100 h-fit sticky top-24">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-gray-900">
                      {editingReviewId ? "Edit Your Review" : "Write a Review"}
                    </h3>
                    {editingReviewId && (
                      <button
                        onClick={() => {
                          setEditingReviewId(null);
                          setRating(0);
                          setComment("");
                        }}
                        className="text-xs font-bold text-gray-500 hover:text-red-500 transition-colors"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>

                  {reviewError && (
                    <div className="mb-4 p-3 bg-red-100 text-red-700 text-xs rounded-xl flex items-center gap-2 font-medium">
                      <AlertCircle size={14} /> {reviewError}
                    </div>
                  )}

                  <form onSubmit={submitReview} className="space-y-4">
                    <div className="mb-6">
                      <label className="block text-sm font-bold text-gray-700 mb-2">Tap to Rate</label>
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={32}
                            className={`cursor-pointer transition-all duration-200 transform hover:scale-110 ${star <= (hoverRating || rating) ? "text-yellow-400 fill-yellow-400" : "text-gray-200"
                              }`}
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => setHoverRating(0)}
                            onClick={() => setRating(star)}
                          />
                        ))}
                      </div>
                      <p className="text-xs font-bold text-gray-400 mt-2">
                        {rating === 0 ? "Please select a rating" : rating === 5 ? "Excellent!" : rating === 4 ? "Very Good" : rating === 3 ? "Average" : rating === 2 ? "Poor" : "Terrible"}
                      </p>
                    </div>
                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      rows="4"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-green-500 transition-colors resize-none text-sm"
                      placeholder="Share your experience about this product..."
                      required
                    />
                    <button
                      type="submit"
                      disabled={reviewSubmitting}
                      className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-green-200 transition-all disabled:bg-gray-400 disabled:shadow-none"
                    >
                      {reviewSubmitting ? "Saving..." : editingReviewId ? "Update Review" : "Submit Review"}
                    </button>
                  </form>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center bg-gray-50 rounded-2xl border border-gray-100 p-8 text-center h-fit">
                  <ShieldCheck size={48} className="text-gray-300 mb-4" />
                  <h3 className="text-gray-800 font-bold mb-1">Restricted Action</h3>
                  <p className="text-gray-500 text-sm font-medium">
                    {isOwner ? "Farmers cannot review their own products to maintain authenticity." : "Only verified buyers can leave a review."}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* PAYMENT MODAL */}
        {showPaymentModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-[100] p-4">
            <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl animate-in fade-in zoom-in-95 duration-200">
              {isProcessing ? (
                <div className="flex flex-col items-center justify-center py-10">
                  <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-green-600 mb-4"></div>
                  <h2 className="text-xl font-bold text-gray-800">Processing Securely...</h2>
                  <p className="text-gray-500 text-sm mt-1">Please wait, do not close the window.</p>
                </div>
              ) : (
                <>
                  <h2 className="text-2xl font-black text-gray-900 mb-6 border-b border-gray-100 pb-4">Checkout</h2>
                  <div className="space-y-6">
                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase mb-2">1. Delivery Option</label>
                      <select
                        value={deliveryType}
                        onChange={(e) => setDeliveryType(e.target.value)}
                        className="w-full px-4 py-3 bg-gray-50 rounded-xl border border-gray-200 outline-none focus:border-green-500 font-bold text-gray-800"
                      >
                        <option value="Self-Pickup">🚶‍♂️ Self-Pickup (From Farm)</option>
                        <option value="Home Delivery">🚚 Home Delivery</option>
                      </select>
                    </div>

                    {deliveryType === "Home Delivery" && (
                      <div className="mb-6 animate-in fade-in slide-in-from-top-4 duration-300">
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                          📍 Delivery Address
                        </label>
                        <textarea
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="Enter your full address, landmark, and pincode..."
                          className="w-full px-4 py-3 bg-gray-50 rounded-xl border border-gray-200 outline-none focus:border-green-500 font-medium transition-colors resize-none"
                          rows="3"
                          required
                        />
                      </div>
                    )}
                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase mb-2">2. Payment Method</label>
                      <div className="space-y-3">
                        {["Online", "COD"].map((method) => (
                          <label
                            key={method}
                            className={`block p-4 border-2 rounded-xl cursor-pointer transition-all ${paymentMethod === method ? "border-green-500 bg-green-50" : "border-gray-100 hover:border-gray-200"}`}
                          >
                            <div className="flex items-center gap-3">
                              <input
                                type="radio"
                                name="payment"
                                value={method}
                                checked={paymentMethod === method}
                                onChange={(e) => setPaymentMethod(e.target.value)}
                                className="accent-green-600 w-5 h-5 cursor-pointer"
                              />
                              <div>
                                <p className="font-bold text-gray-800">
                                  {method === "Online" ? "Pay Online (UPI / Card)" : "Cash on Delivery"}
                                </p>
                              </div>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-4 border-t mt-8 pt-6">
                    <button
                      onClick={() => setShowPaymentModal(false)}
                      className="flex-1 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleFinalCheckout}
                      className="flex-1 py-3 bg-green-600 text-white font-bold rounded-xl shadow-lg shadow-green-200 hover:bg-green-700 hover:-translate-y-0.5 transition-all"
                    >
                      {paymentMethod === "Online" ? `Pay ₹${crop.price * Number(quantity)}` : "Confirm Order"}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default ProductDetails;