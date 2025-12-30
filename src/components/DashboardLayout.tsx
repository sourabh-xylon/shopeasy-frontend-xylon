import React, { useMemo, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';

type SubItem = { label: string; to: string };
type NavItem = { 
  label: string; 
  to: string; 
  icon: React.ReactNode; 
  subItems?: SubItem[];
};

const Icon: React.FC<{ name: string; className?: string }> = ({ name, className = 'w-5 h-5' }) => {
  const common = { className: `${className}`, fill: 'none', stroke: 'currentColor', strokeWidth: 1.5 } as any;
  switch (name) {
    case 'dashboard':
      return (
       <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M21 11.9999C21.552 11.9999 22.005 11.5509 21.95 11.0019C21.7195 8.70609 20.7021 6.56062 19.0703 4.92924C17.4386 3.29786 15.2929 2.28096 12.997 2.05092C12.447 1.99592 11.999 2.44892 11.999 3.00092V11.0009C11.999 11.2661 12.1044 11.5205 12.2919 11.708C12.4795 11.8956 12.7338 12.0009 12.999 12.0009L21 11.9999Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M21.2099 15.8901C20.5737 17.3946 19.5787 18.7203 18.3118 19.7514C17.0449 20.7825 15.5447 21.4875 13.9424 21.8049C12.34 22.1222 10.6843 22.0422 9.12006 21.5719C7.55578 21.1015 6.13054 20.2551 4.96893 19.1067C3.80733 17.9583 2.94473 16.5428 2.45655 14.984C1.96837 13.4252 1.86948 11.7706 2.16851 10.1647C2.46755 8.55886 3.15541 7.05071 4.17196 5.77211C5.18851 4.49351 6.5028 3.4834 7.99992 2.83008" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
      );
    case 'brand':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M12 8C16.9706 8 21 6.65685 21 5C21 3.34315 16.9706 2 12 2C7.02944 2 3 3.34315 3 5C3 6.65685 7.02944 8 12 8Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M3 5V19C3 19.7956 3.94821 20.5587 5.63604 21.1213C7.32387 21.6839 9.61305 22 12 22C14.3869 22 16.6761 21.6839 18.364 21.1213C20.0518 20.5587 21 19.7956 21 19V5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M3 12C3 12.7956 3.94821 13.5587 5.63604 14.1213C7.32387 14.6839 9.61305 15 12 15C14.3869 15 16.6761 14.6839 18.364 14.1213C20.0518 13.5587 21 12.7956 21 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
      );
    case 'data':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 12h18M3 6h18M3 18h18" stroke="currentColor" />
        </svg>
      );
    case 'quiz':
      return (
       <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M12 17H12.01" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M15 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V7L15 2Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M9.1001 8.99992C9.34008 8.33855 9.80487 7.78257 10.4132 7.42915C11.0216 7.07574 11.7348 6.94738 12.4282 7.06653C13.1216 7.18567 13.7511 7.54472 14.2066 8.08093C14.6621 8.61714 14.9146 9.29638 14.9201 9.99992C14.9201 11.9999 11.9201 12.9999 11.9201 12.9999" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
      );
    case 'golive':
      return (
       <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M16.2471 7.76099C17.3701 8.88591 18.0008 10.4105 18.0008 12C18.0008 13.5895 17.3701 15.1141 16.2471 16.239" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M19.0752 4.93311C20.9481 6.80814 22.0001 9.34993 22.0001 12.0001C22.0001 14.6503 20.9481 17.1921 19.0752 19.0671" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M4.92487 19.0671C3.05199 17.1921 2 14.6503 2 12.0001C2 9.34993 3.05199 6.80814 4.92487 4.93311" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M7.75323 16.239C6.63024 15.1141 5.99951 13.5895 5.99951 12C5.99951 10.4105 6.63024 8.88591 7.75323 7.76099" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M12 14C13.1046 14 14 13.1046 14 12C14 10.8954 13.1046 10 12 10C10.8954 10 10 10.8954 10 12C10 13.1046 10.8954 14 12 14Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
      );
    case 'integration':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M10 22V7C10 6.73478 9.89464 6.48043 9.70711 6.29289C9.51957 6.10536 9.26522 6 9 6H4C3.46957 6 2.96086 6.21071 2.58579 6.58579C2.21071 6.96086 2 7.46957 2 8V20C2 20.5304 2.21071 21.0391 2.58579 21.4142C2.96086 21.7893 3.46957 22 4 22H16C16.5304 22 17.0391 21.7893 17.4142 21.4142C17.7893 21.0391 18 20.5304 18 20V15C18 14.7348 17.8946 14.4804 17.7071 14.2929C17.5196 14.1054 17.2652 14 17 14H2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M21 2H15C14.4477 2 14 2.44772 14 3V9C14 9.55228 14.4477 10 15 10H21C21.5523 10 22 9.55228 22 9V3C22 2.44772 21.5523 2 21 2Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
      );
    case 'settings':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M12.22 2H11.78C11.2496 2 10.7409 2.21071 10.3658 2.58579C9.99072 2.96086 9.78 3.46957 9.78 4V4.18C9.77964 4.53073 9.68706 4.87519 9.51154 5.17884C9.33602 5.48248 9.08374 5.73464 8.78 5.91L8.35 6.16C8.04596 6.33554 7.70108 6.42795 7.35 6.42795C6.99893 6.42795 6.65404 6.33554 6.35 6.16L6.2 6.08C5.74107 5.81526 5.19584 5.74344 4.684 5.88031C4.17217 6.01717 3.73555 6.35154 3.47 6.81L3.25 7.19C2.98526 7.64893 2.91345 8.19416 3.05031 8.706C3.18717 9.21783 3.52154 9.65445 3.98 9.92L4.13 10.02C4.43228 10.1945 4.68362 10.4451 4.85905 10.7468C5.03448 11.0486 5.1279 11.391 5.13 11.74V12.25C5.1314 12.6024 5.03965 12.949 4.86405 13.2545C4.68844 13.5601 4.43521 13.8138 4.13 13.99L3.98 14.08C3.52154 14.3456 3.18717 14.7822 3.05031 15.294C2.91345 15.8058 2.98526 16.3511 3.25 16.81L3.47 17.19C3.73555 17.6485 4.17217 17.9828 4.684 18.1197C5.19584 18.2566 5.74107 18.1847 6.2 17.92L6.35 17.84C6.65404 17.6645 6.99893 17.5721 7.35 17.5721C7.70108 17.5721 8.04596 17.6645 8.35 17.84L8.78 18.09C9.08374 18.2654 9.33602 18.5175 9.51154 18.8212C9.68706 19.1248 9.77964 19.4693 9.78 19.82V20C9.78 20.5304 9.99072 21.0391 10.3658 21.4142C10.7409 21.7893 11.2496 22 11.78 22H12.22C12.7504 22 13.2591 21.7893 13.6342 21.4142C14.0093 21.0391 14.22 20.5304 14.22 20V19.82C14.2204 19.4693 14.3129 19.1248 14.4885 18.8212C14.664 18.5175 14.9163 18.2654 15.22 18.09L15.65 17.84C15.954 17.6645 16.2989 17.5721 16.65 17.5721C17.0011 17.5721 17.346 17.6645 17.65 17.84L17.8 17.92C18.2589 18.1847 18.8042 18.2566 19.316 18.1197C19.8278 17.9828 20.2645 17.6485 20.53 17.19L20.75 16.8C21.0147 16.3411 21.0866 15.7958 20.9497 15.284C20.8128 14.7722 20.4785 14.3356 20.02 14.07L19.87 13.99C19.5648 13.8138 19.3116 13.5601 19.136 13.2545C18.9604 12.949 18.8686 12.6024 18.87 12.25V11.75C18.8686 11.3976 18.9604 11.051 19.136 10.7455C19.3116 10.4399 19.5648 10.1862 19.87 10.01L20.02 9.92C20.4785 9.65445 20.8128 9.21783 20.9497 8.706C21.0866 8.19416 21.0147 7.64893 20.75 7.19L20.53 6.81C20.2645 6.35154 19.8278 6.01717 19.316 5.88031C18.8042 5.74344 18.2589 5.81526 17.8 6.08L17.65 6.16C17.346 6.33554 17.0011 6.42795 16.65 6.42795C16.2989 6.42795 15.954 6.33554 15.65 6.16L15.22 5.91C14.9163 5.73464 14.664 5.48248 14.4885 5.17884C14.3129 4.87519 14.2204 4.53073 14.22 4.18V4C14.22 3.46957 14.0093 2.96086 13.6342 2.58579C13.2591 2.21071 12.7504 2 12.22 2Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.1046 10.3431 15 12 15Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
      );
    case 'chevron-down':
      return (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      );
    case 'chevron-right':
      return (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      );
    default:
      return null;
  }
};

const navItems: NavItem[] = [
  { label: 'Dashboard', to: '/app', icon: <Icon name="dashboard" /> },
  { label: 'Lead Generation', to: '/app/leads', icon: <Icon name="quiz" /> },
  { label: 'Conversation History', to: '/app/conversations', icon: <Icon name="data" /> },
  { label: 'Simulator', to: '/app/simulate', icon: <Icon name="golive" /> },
  { label: 'Product Expert Branding', to: '/app/brand', icon: <Icon name="brand" /> },
  { label: 'Product Expert Management', to: '/app/management', icon: <Icon name="integration" /> },
  { label: 'Knowledge Base', to: '/app/data-training', icon: <Icon name="data" /> },
  { label: 'Go Live', to: '/app/go-live', icon: <Icon name="golive" /> },
  { 
    label: 'Settings', 
    to: '/app/settings', 
    icon: <Icon name="settings" />,
    subItems: [
      { label: 'Business Settings', to: '/app/settings/business' },
      { label: 'Billing', to: '/app/settings/billing' },
      { label: 'Team Management', to: '/app/team-management' } 
    ]
  },
];

// Rest of the component remains exactly the same...
const DashboardLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [expandedItems, setExpandedItems] = useState<string[]>(() => {
    return location.pathname.startsWith('/app/settings') ? ['/app/settings'] : [];
  });
  
  // UPDATED - Get email from login and generate name from email
  const userInfo = useMemo(() => {
    // First try to get email from login
    const loginEmail = localStorage.getItem('userEmail');
    if (loginEmail) {
      // Generate name from email (part before @, capitalize first letter)
      const namePart = loginEmail.split('@')[0];
      const generatedName = namePart.charAt(0).toUpperCase() + namePart.slice(1).replace(/[._-]/g, ' ');
      return { name: generatedName, email: loginEmail };
    }
    
    // Fallback to existing logic
    try {
      const keys = ['brandInfo', 'shoptimism_brand_info'];
      for (const k of keys) {
        const raw = localStorage.getItem(k);
        if (raw) {
          const obj = JSON.parse(raw);
          const name: string = obj.name || obj.brand_name || 'User';
          const email: string = obj.business_email || 'user@shoptimism.ai';
          return { name, email };
        }
      }
    } catch {}
    return { name: 'User', email: 'user@shoptimism.ai' };
  }, []);

  const getHeaderTitle = () => {
    const path = location.pathname;
    
    if (path.startsWith('/app/settings')) {
      if (path.includes('/business')) return 'Business Settings';
      if (path.includes('/billing')) return 'Billing Settings';
      if (path.includes('/team')) return 'Team Management';
      return 'Settings';
    }
    
    // ADD THIS - Handle team management route
    if (path === '/app/team-management') return 'Team Management';
    
    const matchedItem = navItems.find(n => {
      if (n.to === '/app') return path === '/app';
      return path.startsWith(n.to);
    });
    
    return matchedItem?.label || 'Dashboard';
  };

  const toggleExpanded = (itemTo: string) => {
    setExpandedItems(prev => 
      prev.includes(itemTo) 
        ? prev.filter(item => item !== itemTo)
        : [...prev, itemTo]
    );
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem('shoptimism_tenant_id');
      localStorage.removeItem('brandInfo');
      localStorage.removeItem('shoptimism_brand_info');
      localStorage.removeItem('userEmail'); // ADD THIS - Clean up login email
    } catch {}
    navigate('/');
  };

  return (
    <div className="h-screen overflow-hidden bg-gray-50 flex">
      {/* Sidebar - Light theme with blue highlights */}
      <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-gray-200">
          <span className="text-lg font-semibold text-gray-900">Shoptimism</span>
        </div>
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const hasSubItems = item.subItems && item.subItems.length > 0;
            const isExpanded = expandedItems.includes(item.to);
            const isSettingsActive = item.to === '/app/settings' && location.pathname.startsWith('/app/settings');

            return (
              <div key={item.to}>
                {/* Main Nav Item */}
                {hasSubItems ? (
                  <button
                    onClick={() => toggleExpanded(item.to)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                      isSettingsActive 
                        ? 'bg-blue-50 text-blue-700 font-medium' 
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <span className={isSettingsActive ? 'text-blue-600' : 'text-gray-500'}>{item.icon}</span>
                    <span className="flex-1 text-left">{item.label}</span>
                    <Icon name={isExpanded ? 'chevron-down' : 'chevron-right'} />
                  </button>
                ) : (
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                        isActive 
                          ? 'bg-blue-50 text-blue-700 font-medium' 
                          : 'text-gray-700 hover:bg-gray-50'
                      }`
                    }
                    end
                  >
                    {({ isActive }) => (
                      <>
                        <span className={isActive ? 'text-blue-600' : 'text-gray-500'}>{item.icon}</span>
                        <span>{item.label}</span>
                      </>
                    )}
                  </NavLink>
                )}

                {/* Sub Items */}
                {hasSubItems && isExpanded && (
                  <div className="ml-6 mt-1 space-y-1">
                    {item.subItems!.map((subItem) => (
                      <NavLink
                        key={subItem.to}
                        to={subItem.to}
                        className={({ isActive }) =>
                          `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                            isActive 
                              ? 'bg-blue-50 text-blue-700 font-medium' 
                              : 'text-gray-600 hover:bg-gray-50'
                          }`
                        }
                      >
                        <span className="text-xs">•</span>
                        <span>{subItem.label}</span>
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-semibold">
              {userInfo.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate text-gray-900">{userInfo.name}</div>
              <div className="text-xs text-gray-500 truncate">{userInfo.email}</div>
            </div>
            <button
              title="Logout"
              onClick={handleLogout}
              className="p-2 rounded-md hover:bg-gray-100 text-gray-500 hover:text-gray-700"
            >
             <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M3.5415 5.33378C3.5415 3.94507 4.76682 2.87549 6.1428 3.06313L9.47617 3.51768C10.6116 3.67251 11.4582 4.64233 11.4582 5.78833V7.08326C11.4582 7.42843 11.738 7.70826 12.0832 7.70826C12.4283 7.70826 12.7082 7.42843 12.7082 7.08326V5.78833C12.7082 4.01724 11.3998 2.51843 9.645 2.27913L6.3117 1.82459C4.18518 1.53461 2.2915 3.18758 2.2915 5.33378V14.6703C2.2915 17.0673 4.62284 18.772 6.90702 18.0452L10.2403 16.9846C11.7101 16.517 12.7082 15.152 12.7082 13.6097V12.9166C12.7082 12.5714 12.4283 12.2916 12.0832 12.2916C11.738 12.2916 11.4582 12.5714 11.4582 12.9166V13.6097C11.4582 14.6077 10.8123 15.4908 9.86134 15.7935L6.52801 16.8541C5.05001 17.3243 3.5415 16.2213 3.5415 14.6703V5.33378Z" fill="currentColor"/>
<path d="M14.1043 7.09854C14.3261 6.834 14.7203 6.79928 14.9848 7.02101L17.1815 8.86217C17.884 9.45083 17.884 10.5486 17.1815 11.1373L14.9849 12.979C14.7203 13.2007 14.3262 13.1661 14.1044 12.9016C13.8827 12.637 13.9173 12.2428 14.1818 12.0211L15.847 10.625H7.5C7.15483 10.625 6.875 10.3452 6.875 10C6.875 9.65483 7.15483 9.375 7.5 9.375H15.8475L14.1819 7.97902C13.9173 7.75729 13.8826 7.36309 14.1043 7.09854Z" fill="currentColor"/>
</svg>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 flex flex-col h-screen">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 md:px-8 flex-none">
          <h1 className="text-base md:text-lg font-semibold text-gray-900">{getHeaderTitle()}</h1>
          <div className="flex items-center gap-2">
            <button className="px-3 py-1.5 text-xs rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50">Help</button>
            <button className="px-3 py-1.5 text-xs rounded-md bg-blue-600 text-white hover:bg-blue-700">Email Support</button>
          </div>
        </header>
        <div className="overflow-y-auto flex-1 min-h-0">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
