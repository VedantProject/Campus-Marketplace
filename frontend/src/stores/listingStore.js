import toast from 'react-hot-toast';
import {create} from 'zustand';
import {api} from '../lib/api';

export const useListingStore = create(
    (set) => ({
      listings: [],
      selectedListing: null,
      wishlist: [],
      loading: false,
      pagination: null,
      fetchListings: async (params = {}) => {
        set({loading: true});
        try {
          const {data} = await api.get('/listings', {params, silent: true});
          set({listings: data.items, pagination: data.pagination});
        } finally {
          set({loading: false});
        }
      },
      fetchMyListings: async () => {
        set({loading: true});
        try {
          const {data} =
              await api.get('/listings/dashboard/me', {silent: true});
          set({listings: data.items});
        } finally {
          set({loading: false});
        }
      },
      fetchListing: async (id) => {
        set({loading: true});
        const {data} = await api.get(`/listings/${id}`, {silent: true});
        set({selectedListing: data.listing, loading: false});
      },
      createListing: async (payload) => {
        const {data} = await api.post('/listings', payload);
        set((state) => ({listings: [data.listing, ...state.listings]}));
        toast.success('Listing published');
        return data.listing;
      },
      updateListing: async (id, payload) => {
        const {data} = await api.put(`/listings/${id}`, payload);
        set((state) => ({
              listings: state.listings.map(
                  (item) => (item._id === id ? data.listing : item))
            }));
        toast.success('Listing updated');
      },
      deleteListing: async (id) => {
        await api.delete(`/listings/${id}`);
        set((state) =>
                ({listings: state.listings.filter((item) => item._id !== id)}));
        toast.success('Listing deleted');
      },
      markAsSold: async (id) => {
        const {data} = await api.patch(`/listings/${id}/sold`);
        set((state) => ({
              listings: state.listings.map(
                  (item) => (item._id === id ? data.listing : item))
            }));
        toast.success('Marked as sold');
      },
      toggleSave: async (id) => {
        const {data} = await api.patch(`/listings/${id}/save`);
        toast.success(
            data.saved ? 'Saved to wishlist' : 'Removed from wishlist');
      },
      fetchWishlist: async () => {
        const {data} = await api.get('/listings/wishlist/me', {silent: true});
        set({wishlist: data.items});
      }
    }));
