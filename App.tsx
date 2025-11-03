import React, { useState, useMemo, useEffect } from 'react';
import { User, onAuthStateChanged, signOut, sendPasswordResetEmail } from 'firebase/auth';
import { auth, db } from './firebase';
import { collection, query, where, onSnapshot, doc, deleteDoc, updateDoc, writeBatch } from 'firebase/firestore';
import Login from './components/Login';
import Header from './components/Header';
import Cart from './components/Cart';
import ClientList from './components/ClientList';
import BottomNav from './components/BottomNav';
import Notifications from './components/Notifications';
import ServiceGrid from './components/ServiceGrid';
import ServiceModal from './components/ServiceModal';
import AddServiceSelectionModal from './components/AddServiceSelectionModal';
import Toast from './components/Toast';
import ResellerPanel from './components/ResellerPanel';
import ImportClients from './components/ImportClients';
import ChangePasswordModal from './components/ChangePasswordModal';
import { STREAMING_SERVICES } from './constants';
import type { CartItem, StreamingService } from './types';

// Type for customer data used in the "Add Service" flow
interface CustomerData {
  name: string;
  phone: string;
  subscriptions: CartItem[];
}

// Type for the toast notification
interface ToastState {
  id: number;
  message: string;
  ctaText: string;
  onCtaClick: () => void;
}

const LoadingScreen = () => (
    <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <svg className="animate-spin h-10 w-10 text-cyan-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
    </div>
);


function App() {
  const [user, setUser] = useState<User | null>(null);
  const [userRole, setUserRole] = useState<'Admin' | 'Reseller' | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [clients, setClients] = useState<CartItem[]>([]);
  const [activeView, setActiveView] = useState<'services' | 'clients' | 'notifications' | 'resellers'>('services');
  const [modalConfig, setModalConfig] = useState<{ service: StreamingService; initialData?: { name: string; phone: string } } | null>(null);
  const [customerForNewService, setCustomerForNewService] = useState<CustomerData | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        if (currentUser.email === 'sebastianpavon90@gmail.com') {
          setUserRole('Admin');
        } else {
          setUserRole('Reseller');
        }
      } else {
        setUserRole(null);
      }
      setIsAuthLoading(false);
    });
    return () => unsubscribe(); // Cleanup subscription on unmount
  }, []);

  // Firestore listener for real-time client data
  useEffect(() => {
    if (!user || !user.email) {
      setClients([]);
      return;
    }

    const subscriptionsCollection = collection(db, 'subscriptions');
    let q;

    // Admin sees all subscriptions, Reseller sees only their own
    if (userRole === 'Admin') {
      q = query(subscriptionsCollection);
    } else {
      q = query(subscriptionsCollection, where('resellerId', '==', user.email));
    }

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const subscriptionsData = querySnapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id,
      })) as CartItem[];
      setClients(subscriptionsData);
    }, (error) => {
      console.error("Error fetching subscriptions: ", error);
      // Optionally set an error state to show in the UI
    });

    return () => unsubscribe(); // Cleanup listener on unmount or user change
  }, [user, userRole]);

  const adminClients = useMemo(() => {
    if (userRole !== 'Admin' || !user || !user.email) return [];
    // Clients managed directly by the admin
    return clients.filter(c => c.resellerId === user.email);
  }, [clients, user, userRole]);

  const resellerClients = useMemo(() => {
    if (userRole !== 'Admin' || !user || !user.email) return [];
    // Clients managed by other resellers
    return clients.filter(c => c.resellerId !== user.email);
  }, [clients, user, userRole]);

  const clientsForView = useMemo(() => {
    if (userRole === 'Admin') {
      // The "My Clients" view for an Admin shows only clients assigned to them
      return adminClients;
    }
    // For Resellers, the `clients` state already contains only their clients due to the Firestore query
    return clients;
  }, [userRole, adminClients, clients]);
  
  const clientsForNotifications = useMemo(() => {
    // Admins see notifications for all clients. Resellers only for their own.
    // The `clients` state already reflects this based on the user role and Firestore query.
    return clients;
  }, [clients]);
  
  const handleAddToCart = (
    serviceToAdd: StreamingService, 
    screensToAdd: number, 
    customerName: string, 
    customerPhone: string,
    options: { bypassClientExistsCheck?: boolean } = {}
  ) => {
    if (!options.bypassClientExistsCheck) {
      const relevantClients = userRole === 'Admin' ? clients : clientsForView;
      const existingClient = relevantClients.find(c => 
          c.customerPhone === customerPhone || 
          c.customerName.toLowerCase() === customerName.toLowerCase()
      );

       if (userRole === 'Admin' && existingClient && existingClient.resellerId !== user?.email) {
         setToast({
              id: Date.now(),
              message: `"${existingClient.customerName}" ya es cliente de otro revendedor.`,
              ctaText: 'Ver Revendedores',
              onCtaClick: () => {
                  setActiveView('resellers');
                  setToast(null);
              }
          });
          return;
      } else if (existingClient) {
          setToast({
              id: Date.now(),
              message: `El cliente "${existingClient.customerName}" ya existe.`,
              ctaText: 'Ver Cliente',
              onCtaClick: () => {
                  setActiveView('clients');
                  setToast(null);
              }
          });
          return;
      }
    }
    
    const renewalDate = new Date();
    renewalDate.setDate(renewalDate.getDate() + 30);

    const newItem: CartItem = {
      id: `${serviceToAdd.name}-${Date.now()}`, // Temporary ID for the cart
      ...serviceToAdd,
      screens: screensToAdd,
      renewalDate: renewalDate.toISOString().split('T')[0],
      customerName,
      customerPhone,
      resellerId: user!.email!, // Assign the subscription to the current user's email
    };
    setCartItems(prevItems => [...prevItems, newItem]);
  };
  
  const handleAddToCartAndCloseModal = (
    serviceToAdd: StreamingService, 
    screensToAdd: number, 
    customerName: string, 
    customerPhone: string,
    options: { bypassClientExistsCheck?: boolean } = {}
    ) => {
    handleAddToCart(serviceToAdd, screensToAdd, customerName, customerPhone, options);
    setModalConfig(null);
  };

  const handleUpdateCartItem = (itemId: string, updates: Partial<Pick<CartItem, 'renewalDate'>>) => {
    setCartItems(prevItems =>
        prevItems.map(item =>
            item.id === itemId ? { ...item, ...updates } : item
        )
    );
  };

  const handleRemoveFromCart = (itemId: string) => {
      setCartItems(prevItems => prevItems.filter(item => item.id !== itemId));
  };

  const handleAddClient = async () => {
    if (cartItems.length === 0 || !user) return;

    const batch = writeBatch(db);
    const subscriptionsCollection = collection(db, 'subscriptions');

    cartItems.forEach(item => {
        const { id, ...itemData } = item; // remove temporary cart ID before saving
        const newSubRef = doc(subscriptionsCollection); // Firestore generates ID
        batch.set(newSubRef, itemData);
    });

    try {
        await batch.commit();
        setCartItems([]); // Clear cart on success
    } catch (error) {
        console.error("Error saving new subscriptions: ", error);
        // Optionally show an error toast to the user
    }
  };

  const handleRemoveClient = async (clientId: string) => {
    try {
      await deleteDoc(doc(db, 'subscriptions', clientId));
    } catch (error) {
      console.error("Error removing client subscription: ", error);
    }
  };
  
  const handleUpdateClient = async (clientId: string, updates: Partial<Pick<CartItem, 'screens'>>) => {
    try {
      await updateDoc(doc(db, 'subscriptions', clientId), updates);
    } catch (error) {
      console.error("Error updating client subscription: ", error);
    }
  };
  
  const handleOpenAddServiceFlow = (customerData: CustomerData) => {
    setCustomerForNewService(customerData);
  };

  const handleSelectServiceForCustomer = (service: StreamingService) => {
    if (customerForNewService) {
      setModalConfig({
        service,
        initialData: { name: customerForNewService.name, phone: customerForNewService.phone },
      });
      setCustomerForNewService(null);
    }
  };

  const handleLogout = async () => {
    try {
        await signOut(auth);
    } catch (error) {
        console.error("Error signing out: ", error);
    }
  };
  
  const handlePasswordChangeRequest = () => {
    if (user && user.email) {
      return sendPasswordResetEmail(auth, user.email);
    }
    return Promise.reject('No user is logged in.');
  };

  const cartItemCount = cartItems.length;

  const notificationCount = clientsForNotifications.filter(client => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const renewalDate = new Date(client.renewalDate + 'T00:00:00');
    const diffTime = renewalDate.getTime() - today.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 7;
  }).length;

  if (isAuthLoading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return <Login />;
  }

  return (
    <div className="bg-slate-900 text-white min-h-screen font-sans pb-24">
      <Header 
        cartItemCount={cartItemCount} 
        userRole={userRole}
        onOpenPasswordModal={() => setIsPasswordModalOpen(true)}
        onLogout={handleLogout}
      />
      {toast && (
          <Toast
            key={toast.id}
            message={toast.message}
            ctaText={toast.ctaText}
            onCtaClick={toast.onCtaClick}
            onClose={() => setToast(null)}
          />
      )}
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeView === 'services' && (
          <>
            <div className="text-center mb-12">
              <h2 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Crea un plan para tu cliente</h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
              <div className="lg:col-span-2">
                <ServiceGrid services={STREAMING_SERVICES} onSelect={(service) => setModalConfig({ service })} />
              </div>
              
              <div className="lg:col-span-1 sticky top-24">
                <Cart 
                  items={cartItems} 
                  onUpdateItem={handleUpdateCartItem} 
                  onRemoveItem={handleRemoveFromCart}
                  onAddClient={handleAddClient}
                />
              </div>
            </div>
          </>
        )}

        {activeView === 'clients' && user && (
          <div className="mt-2 space-y-8">
            {userRole === 'Admin' && (
              <ImportClients user={user} />
            )}
            <ClientList 
                clients={clientsForView}
                userRole={userRole}
                onRemoveClient={handleRemoveClient} 
                onUpdateClient={handleUpdateClient}
                onAddService={handleOpenAddServiceFlow}
            />
          </div>
        )}

        {activeView === 'resellers' && userRole === 'Admin' && (
            <div className="mt-2 space-y-8">
                <ResellerPanel
                    clients={resellerClients}
                />
            </div>
        )}

        {activeView === 'notifications' && (
           <div className="mt-2">
            <Notifications clients={clientsForNotifications} />
          </div>
        )}

      </main>
      <BottomNav activeView={activeView} onViewChange={setActiveView} notificationCount={notificationCount} userRole={userRole} />

      {modalConfig && (
        <ServiceModal 
            service={modalConfig.service}
            initialData={modalConfig.initialData}
            onAddToCart={handleAddToCartAndCloseModal}
            onClose={() => setModalConfig(null)}
        />
      )}

      {customerForNewService && (
        <AddServiceSelectionModal
          isOpen={!!customerForNewService}
          onClose={() => setCustomerForNewService(null)}
          onSelectService={handleSelectServiceForCustomer}
          allServices={STREAMING_SERVICES}
          existingSubscriptions={customerForNewService.subscriptions}
          customerName={customerForNewService.name}
        />
      )}

      {isPasswordModalOpen && user && user.email && (
        <ChangePasswordModal
          userEmail={user.email}
          onClose={() => setIsPasswordModalOpen(false)}
          onConfirm={handlePasswordChangeRequest}
        />
      )}
    </div>
  );
}

export default App;
