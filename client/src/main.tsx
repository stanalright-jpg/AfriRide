import "./index.css";

// Direct DOM manipulation approach to bypass React loading issues
console.log('🚀 Starting AfriRide with direct DOM approach...');

const rootElement = document.getElementById("root");

if (rootElement) {
  console.log('✅ Root element found, creating app...');
  
  // Create the app directly with DOM
  rootElement.innerHTML = `
    <div style="
      min-height: 100vh;
      background: linear-gradient(135deg, #10b981 0%, #f59e0b 50%, #ef4444 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      text-align: center;
      padding: 2rem;
      box-sizing: border-box;
    ">
      <div style="max-width: 1200px; width: 100%;">
        <div style="margin-bottom: 3rem;">
          <div style="font-size: 4rem; margin-bottom: 1rem; font-weight: 900; text-shadow: 0 4px 12px rgba(0,0,0,0.3);">
            🚗 AfriRide
          </div>
          <div style="font-size: 1.5rem; opacity: 0.9; font-weight: 600;">
            Africa's Ultimate Super App
          </div>
        </div>
        
        <div style="
          display: grid; 
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); 
          gap: 1.5rem; 
          margin-bottom: 3rem;
        ">
          <div class="service-card" data-path="/passenger" style="
            background: rgba(255,255,255,0.1);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255,255,255,0.2);
            border-radius: 15px;
            padding: 2rem;
            cursor: pointer;
            transition: all 0.3s ease;
            box-shadow: 0 8px 32px rgba(0,0,0,0.1);
          ">
            <div style="font-size: 3rem; margin-bottom: 1rem;">🚗</div>
            <div style="font-size: 1.3rem; font-weight: bold; margin-bottom: 0.5rem; text-shadow: 0 2px 4px rgba(0,0,0,0.2);">Book a Ride</div>
            <div style="opacity: 0.8;">Request rides from drivers</div>
          </div>
          
          <div class="service-card" data-path="/food-delivery" style="
            background: rgba(255,255,255,0.1);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255,255,255,0.2);
            border-radius: 15px;
            padding: 2rem;
            cursor: pointer;
            transition: all 0.3s ease;
            box-shadow: 0 8px 32px rgba(0,0,0,0.1);
          ">
            <div style="font-size: 3rem; margin-bottom: 1rem;">🍕</div>
            <div style="font-size: 1.3rem; font-weight: bold; margin-bottom: 0.5rem; text-shadow: 0 2px 4px rgba(0,0,0,0.2);">Food Delivery</div>
            <div style="opacity: 0.8;">Order from restaurants</div>
          </div>
          
          <div class="service-card" data-path="/grocery-delivery" style="
            background: rgba(255,255,255,0.1);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255,255,255,0.2);
            border-radius: 15px;
            padding: 2rem;
            cursor: pointer;
            transition: all 0.3s ease;
            box-shadow: 0 8px 32px rgba(0,0,0,0.1);
          ">
            <div style="font-size: 3rem; margin-bottom: 1rem;">🛒</div>
            <div style="font-size: 1.3rem; font-weight: bold; margin-bottom: 0.5rem; text-shadow: 0 2px 4px rgba(0,0,0,0.2);">Grocery Delivery</div>
            <div style="opacity: 0.8;">Shop groceries online</div>
          </div>
          
          <div class="service-card" data-path="/parcel-delivery" style="
            background: rgba(255,255,255,0.1);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255,255,255,0.2);
            border-radius: 15px;
            padding: 2rem;
            cursor: pointer;
            transition: all 0.3s ease;
            box-shadow: 0 8px 32px rgba(0,0,0,0.1);
          ">
            <div style="font-size: 3rem; margin-bottom: 1rem;">📦</div>
            <div style="font-size: 1.3rem; font-weight: bold; margin-bottom: 0.5rem; text-shadow: 0 2px 4px rgba(0,0,0,0.2);">Parcel Delivery</div>
            <div style="opacity: 0.8;">Send packages safely</div>
          </div>
          
          <div class="service-card" data-path="/driver" style="
            background: rgba(255,255,255,0.1);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255,255,255,0.2);
            border-radius: 15px;
            padding: 2rem;
            cursor: pointer;
            transition: all 0.3s ease;
            box-shadow: 0 8px 32px rgba(0,0,0,0.1);
          ">
            <div style="font-size: 3rem; margin-bottom: 1rem;">💰</div>
            <div style="font-size: 1.3rem; font-weight: bold; margin-bottom: 0.5rem; text-shadow: 0 2px 4px rgba(0,0,0,0.2);">Drive & Earn</div>
            <div style="opacity: 0.8;">Join as a driver</div>
          </div>
          
          <div class="service-card" data-path="/city-heat-map" style="
            background: rgba(255,255,255,0.1);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255,255,255,0.2);
            border-radius: 15px;
            padding: 2rem;
            cursor: pointer;
            transition: all 0.3s ease;
            box-shadow: 0 8px 32px rgba(0,0,0,0.1);
          ">
            <div style="font-size: 3rem; margin-bottom: 1rem;">📊</div>
            <div style="font-size: 1.3rem; font-weight: bold; margin-bottom: 0.5rem; text-shadow: 0 2px 4px rgba(0,0,0,0.2);">City Heat Map</div>
            <div style="opacity: 0.8;">View real-time demand</div>
          </div>
        </div>
        
        <div style="display: flex; justify-content: center; gap: 1rem; flex-wrap: wrap;">
          <button id="auth-btn" style="
            background: rgba(255,255,255,0.2);
            border: 1px solid rgba(255,255,255,0.3);
            color: white;
            padding: 0.75rem 1.5rem;
            border-radius: 25px;
            cursor: pointer;
            font-size: 1rem;
            font-weight: 600;
            backdrop-filter: blur(10px);
            transition: all 0.3s ease;
            text-shadow: 0 2px 4px rgba(0,0,0,0.2);
          ">
            Sign In / Register
          </button>
          <button id="help-btn" style="
            background: transparent;
            border: 1px solid rgba(255,255,255,0.4);
            color: white;
            padding: 0.75rem 1.5rem;
            border-radius: 25px;
            cursor: pointer;
            font-size: 1rem;
            font-weight: 600;
            transition: all 0.3s ease;
            text-shadow: 0 2px 4px rgba(0,0,0,0.2);
          ">
            Help & Support
          </button>
        </div>
      </div>
    </div>
  `;
  
  // Add interaction handlers after DOM is ready
  setTimeout(() => {
    // Service card interactions
    const serviceCards = rootElement.querySelectorAll('.service-card');
    serviceCards.forEach(card => {
      card.addEventListener('click', (e) => {
        const path = (e.currentTarget as HTMLElement).dataset.path;
        if (path) {
          console.log('🎯 Navigating to:', path);
          window.location.href = path;
        }
      });
      
      card.addEventListener('mouseenter', (e) => {
        const target = e.currentTarget as HTMLElement;
        target.style.background = 'rgba(255,255,255,0.25)';
        target.style.transform = 'translateY(-4px) scale(1.02)';
      });
      
      card.addEventListener('mouseleave', (e) => {
        const target = e.currentTarget as HTMLElement;
        target.style.background = 'rgba(255,255,255,0.1)';
        target.style.transform = 'translateY(0) scale(1)';
      });
    });
    
    // Auth button
    const authBtn = rootElement.querySelector('#auth-btn');
    if (authBtn) {
      authBtn.addEventListener('click', () => {
        console.log('🔐 Navigating to auth');
        window.location.href = '/auth';
      });
    }
    
    // Help button
    const helpBtn = rootElement.querySelector('#help-btn');
    if (helpBtn) {
      helpBtn.addEventListener('click', () => {
        console.log('❓ Navigating to help');
        window.location.href = '/live-chat';
      });
    }
    
    console.log('✅ AfriRide app loaded successfully with direct DOM!');
  }, 100);
  
} else {
  console.error('❌ Root element not found!');
}