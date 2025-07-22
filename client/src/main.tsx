import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

console.log('Starting AfriRide app...');

const rootElement = document.getElementById("root");

if (rootElement) {
  // Immediately display working AfriRide interface
  rootElement.innerHTML = `
    <div style="min-height: 100vh; background: linear-gradient(135deg, #10b981 0%, #f59e0b 50%, #ef4444 100%); padding: 2rem 1rem; font-family: system-ui, -apple-system, sans-serif;">
      <div style="max-width: 1200px; margin: 0 auto;">
        <!-- Header -->
        <div style="text-align: center; margin-bottom: 3rem;">
          <div style="display: flex; align-items: center; justify-content: center; margin-bottom: 2rem; flex-wrap: wrap; gap: 1rem;">
            <!-- Logo Container -->
            <div style="width: 100px; height: 100px; border-radius: 20px; overflow: hidden; box-shadow: 0 15px 40px rgba(0,0,0,0.4); border: 3px solid rgba(255,255,255,0.3); background: rgba(16, 185, 129, 0.9); display: flex; align-items: center; justify-content: center;">
              <img src="/attached_assets/ChatGPT_Image_Jul_17__2025__08_01_10_PM-removebg-preview_1752775501510.png" alt="AfriRide" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.style.display='none'; this.parentNode.innerHTML='<svg width=50 height=50 viewBox=0 0 24 24 fill=none stroke=white stroke-width=2><path d=M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z/><circle cx=12 cy=10 r=3/></svg>';" />
            </div>
            
            <!-- Brand Text -->
            <div>
              <h1 style="font-size: clamp(3rem, 8vw, 5rem); font-weight: 900; margin: 0; color: white; text-shadow: 0 6px 15px rgba(0,0,0,0.5); letter-spacing: -0.02em;">AfriRide</h1>
              <div style="font-size: clamp(1.2rem, 4vw, 1.6rem); color: rgba(255,255,255,0.95); font-weight: 600; margin-top: 0.5rem;">Africa's Super App</div>
            </div>
          </div>
          
          <div style="font-size: clamp(1rem, 3vw, 1.2rem); color: rgba(255,255,255,0.9); background: rgba(255,255,255,0.15); padding: 1rem 2rem; border-radius: 30px; display: inline-block; backdrop-filter: blur(15px); border: 1px solid rgba(255,255,255,0.2); margin-bottom: 2rem;">
            Choose Your Service
          </div>
        </div>

        <!-- Services Grid -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 2rem; margin-bottom: 3rem;">
          <!-- City Heat Map -->
          <div onclick="window.location.href='/city-heat-map'" style="position: relative; background: rgba(255,255,255,0.15); backdrop-filter: blur(20px); border: 1px solid rgba(255,255,255,0.25); border-radius: 24px; padding: 2.5rem 2rem; text-align: center; cursor: pointer; transition: all 0.3s ease; box-shadow: 0 10px 35px rgba(0,0,0,0.2);" 
               onmouseover="this.style.transform='translateY(-8px) scale(1.03)'; this.style.background='rgba(255,255,255,0.25)'; this.style.boxShadow='0 20px 50px rgba(0,0,0,0.3)';" 
               onmouseout="this.style.transform='translateY(0) scale(1)'; this.style.background='rgba(255,255,255,0.15)'; this.style.boxShadow='0 10px 35px rgba(0,0,0,0.2)';">
            <div style="position: absolute; top: 1rem; right: 1rem; background: #f59e0b; color: white; padding: 0.25rem 0.75rem; border-radius: 12px; font-size: 0.75rem; font-weight: 700; box-shadow: 0 4px 12px rgba(245, 158, 11, 0.4);">HOT</div>
            <div style="width: 5rem; height: 5rem; background: rgba(59, 130, 246, 0.3); border: 2px solid rgba(59, 130, 246, 0.5); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1.5rem; font-size: 2rem; backdrop-filter: blur(10px); box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4);">📊</div>
            <h3 style="font-size: 1.5rem; font-weight: 700; color: white; margin: 0 0 0.5rem 0;">City Heat Map</h3>
            <p style="font-size: 1rem; color: rgba(255,255,255,0.8); margin: 0 0 1rem 0; font-style: italic;">Real-time demand insights across African cities</p>
            <div style="display: flex; justify-content: space-between; font-size: 0.9rem; color: rgba(255,255,255,0.7);"><span>⏱ 2-3 min</span><span>📈 85% popular</span></div>
          </div>
          
          <!-- Book a Ride -->
          <div onclick="window.location.href='/passenger'" style="position: relative; background: rgba(255,255,255,0.15); backdrop-filter: blur(20px); border: 2px solid rgba(16, 185, 129, 0.5); border-radius: 24px; padding: 2.5rem 2rem; text-align: center; cursor: pointer; transition: all 0.3s ease; box-shadow: 0 15px 40px rgba(16, 185, 129, 0.2);" 
               onmouseover="this.style.transform='translateY(-8px) scale(1.03)'; this.style.background='rgba(255,255,255,0.25)'; this.style.boxShadow='0 25px 60px rgba(16, 185, 129, 0.3)';" 
               onmouseout="this.style.transform='translateY(0) scale(1)'; this.style.background='rgba(255,255,255,0.15)'; this.style.boxShadow='0 15px 40px rgba(16, 185, 129, 0.2)';">
            <div style="position: absolute; top: 1rem; right: 1rem; background: #ef4444; color: white; padding: 0.25rem 0.75rem; border-radius: 12px; font-size: 0.75rem; font-weight: 700; box-shadow: 0 4px 12px rgba(239, 68, 68, 0.4);">HIGH</div>
            <div style="width: 5rem; height: 5rem; background: rgba(16, 185, 129, 0.3); border: 2px solid rgba(16, 185, 129, 0.5); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1.5rem; font-size: 2rem; backdrop-filter: blur(10px); box-shadow: 0 6px 20px rgba(16, 185, 129, 0.4);">🚗</div>
            <h3 style="font-size: 1.5rem; font-weight: 700; color: white; margin: 0 0 0.5rem 0;">Book a Ride</h3>
            <p style="font-size: 1rem; color: rgba(255,255,255,0.8); margin: 0 0 1rem 0; font-style: italic;">Safe & reliable transport with competitive pricing</p>
            <div style="display: flex; justify-content: space-between; font-size: 0.9rem; color: rgba(255,255,255,0.7);"><span>⏱ 5-12 min</span><span>📈 98% popular</span></div>
          </div>
          
          <!-- Food Delivery -->
          <div onclick="window.location.href='/food-delivery'" style="position: relative; background: rgba(255,255,255,0.15); backdrop-filter: blur(20px); border: 2px solid rgba(245, 158, 11, 0.5); border-radius: 24px; padding: 2.5rem 2rem; text-align: center; cursor: pointer; transition: all 0.3s ease; box-shadow: 0 15px 40px rgba(245, 158, 11, 0.2);" 
               onmouseover="this.style.transform='translateY(-8px) scale(1.03)'; this.style.background='rgba(255,255,255,0.25)'; this.style.boxShadow='0 25px 60px rgba(245, 158, 11, 0.3)';" 
               onmouseout="this.style.transform='translateY(0) scale(1)'; this.style.background='rgba(255,255,255,0.15)'; this.style.boxShadow='0 15px 40px rgba(245, 158, 11, 0.2)';">
            <div style="position: absolute; top: 1rem; right: 1rem; background: #ef4444; color: white; padding: 0.25rem 0.75rem; border-radius: 12px; font-size: 0.75rem; font-weight: 700; box-shadow: 0 4px 12px rgba(239, 68, 68, 0.4);">HIGH</div>
            <div style="width: 5rem; height: 5rem; background: rgba(245, 158, 11, 0.3); border: 2px solid rgba(245, 158, 11, 0.5); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1.5rem; font-size: 2rem; backdrop-filter: blur(10px); box-shadow: 0 6px 20px rgba(245, 158, 11, 0.4);">🍕</div>
            <h3 style="font-size: 1.5rem; font-weight: 700; color: white; margin: 0 0 0.5rem 0;">Food Delivery</h3>
            <p style="font-size: 1rem; color: rgba(255,255,255,0.8); margin: 0 0 1rem 0; font-style: italic;">Lunch time - extensive restaurant selection</p>
            <div style="display: flex; justify-content: space-between; font-size: 0.9rem; color: rgba(255,255,255,0.7);"><span>⏱ 25-45 min</span><span>📈 96% popular</span></div>
          </div>
          
          <!-- Grocery Shopping -->
          <div onclick="window.location.href='/grocery-delivery'" style="position: relative; background: rgba(255,255,255,0.15); backdrop-filter: blur(20px); border: 1px solid rgba(255,255,255,0.25); border-radius: 24px; padding: 2.5rem 2rem; text-align: center; cursor: pointer; transition: all 0.3s ease; box-shadow: 0 10px 35px rgba(0,0,0,0.2);" 
               onmouseover="this.style.transform='translateY(-8px) scale(1.03)'; this.style.background='rgba(255,255,255,0.25)'; this.style.boxShadow='0 20px 50px rgba(0,0,0,0.3)';" 
               onmouseout="this.style.transform='translateY(0) scale(1)'; this.style.background='rgba(255,255,255,0.15)'; this.style.boxShadow='0 10px 35px rgba(0,0,0,0.2)';">
            <div style="position: absolute; top: 1rem; right: 1rem; background: #f59e0b; color: white; padding: 0.25rem 0.75rem; border-radius: 12px; font-size: 0.75rem; font-weight: 700; box-shadow: 0 4px 12px rgba(245, 158, 11, 0.4);">MED</div>
            <div style="width: 5rem; height: 5rem; background: rgba(139, 92, 246, 0.3); border: 2px solid rgba(139, 92, 246, 0.5); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1.5rem; font-size: 2rem; backdrop-filter: blur(10px); box-shadow: 0 6px 20px rgba(139, 92, 246, 0.4);">🛒</div>
            <h3 style="font-size: 1.5rem; font-weight: 700; color: white; margin: 0 0 0.5rem 0;">Grocery Shopping</h3>
            <p style="font-size: 1rem; color: rgba(255,255,255,0.8); margin: 0 0 1rem 0; font-style: italic;">Fresh groceries from major supermarkets</p>
            <div style="display: flex; justify-content: space-between; font-size: 0.9rem; color: rgba(255,255,255,0.7);"><span>⏱ 1-2 hours</span><span>📈 85% popular</span></div>
          </div>
          
          <!-- Parcel Delivery -->
          <div onclick="window.location.href='/parcel-delivery'" style="position: relative; background: rgba(255,255,255,0.15); backdrop-filter: blur(20px); border: 1px solid rgba(255,255,255,0.25); border-radius: 24px; padding: 2.5rem 2rem; text-align: center; cursor: pointer; transition: all 0.3s ease; box-shadow: 0 10px 35px rgba(0,0,0,0.2);" 
               onmouseover="this.style.transform='translateY(-8px) scale(1.03)'; this.style.background='rgba(255,255,255,0.25)'; this.style.boxShadow='0 20px 50px rgba(0,0,0,0.3)';" 
               onmouseout="this.style.transform='translateY(0) scale(1)'; this.style.background='rgba(255,255,255,0.15)'; this.style.boxShadow='0 10px 35px rgba(0,0,0,0.2)';">
            <div style="position: absolute; top: 1rem; right: 1rem; background: #6b7280; color: white; padding: 0.25rem 0.75rem; border-radius: 12px; font-size: 0.75rem; font-weight: 700; box-shadow: 0 4px 12px rgba(107, 114, 128, 0.4);">LOW</div>
            <div style="width: 5rem; height: 5rem; background: rgba(239, 68, 68, 0.3); border: 2px solid rgba(239, 68, 68, 0.5); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1.5rem; font-size: 2rem; backdrop-filter: blur(10px); box-shadow: 0 6px 20px rgba(239, 68, 68, 0.4);">📦</div>
            <h3 style="font-size: 1.5rem; font-weight: 700; color: white; margin: 0 0 0.5rem 0;">Parcel Delivery</h3>
            <p style="font-size: 1rem; color: rgba(255,255,255,0.8); margin: 0 0 1rem 0; font-style: italic;">Fast package shipping across the city</p>
            <div style="display: flex; justify-content: space-between; font-size: 0.9rem; color: rgba(255,255,255,0.7);"><span>⏱ 30-90 min</span><span>📈 71% popular</span></div>
          </div>
          
          <!-- Drive & Earn -->
          <div onclick="window.location.href='/driver'" style="position: relative; background: rgba(255,255,255,0.15); backdrop-filter: blur(20px); border: 1px solid rgba(255,255,255,0.25); border-radius: 24px; padding: 2.5rem 2rem; text-align: center; cursor: pointer; transition: all 0.3s ease; box-shadow: 0 10px 35px rgba(0,0,0,0.2);" 
               onmouseover="this.style.transform='translateY(-8px) scale(1.03)'; this.style.background='rgba(255,255,255,0.25)'; this.style.boxShadow='0 20px 50px rgba(0,0,0,0.3)';" 
               onmouseout="this.style.transform='translateY(0) scale(1)'; this.style.background='rgba(255,255,255,0.15)'; this.style.boxShadow='0 10px 35px rgba(0,0,0,0.2)';">
            <div style="position: absolute; top: 1rem; right: 1rem; background: #f59e0b; color: white; padding: 0.25rem 0.75rem; border-radius: 12px; font-size: 0.75rem; font-weight: 700; box-shadow: 0 4px 12px rgba(245, 158, 11, 0.4);">MED</div>
            <div style="width: 5rem; height: 5rem; background: rgba(217, 119, 6, 0.3); border: 2px solid rgba(217, 119, 6, 0.5); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1.5rem; font-size: 2rem; backdrop-filter: blur(10px); box-shadow: 0 6px 20px rgba(217, 119, 6, 0.4);">💰</div>
            <h3 style="font-size: 1.5rem; font-weight: 700; color: white; margin: 0 0 0.5rem 0;">Drive & Earn</h3>
            <p style="font-size: 1rem; color: rgba(255,255,255,0.8); margin: 0 0 1rem 0; font-style: italic;">Good earning opportunities during business hours</p>
            <div style="display: flex; justify-content: space-between; font-size: 0.9rem; color: rgba(255,255,255,0.7);"><span>⏱ 10-15 min setup</span><span>📈 75% popular</span></div>
          </div>
        </div>

        <!-- Stats Section -->
        <div style="background: rgba(255,255,255,0.1); backdrop-filter: blur(20px); border-radius: 30px; padding: 3rem 2rem; border: 1px solid rgba(255,255,255,0.2);">
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 2rem; text-align: center;">
            <div>
              <div style="font-size: clamp(3rem, 6vw, 4rem); font-weight: 900; color: #10b981; text-shadow: 0 3px 10px rgba(16, 185, 129, 0.4);">10+</div>
              <div style="font-size: 1.2rem; color: rgba(255,255,255,0.9); font-weight: 600;">African Cities</div>
            </div>
            <div>
              <div style="font-size: clamp(3rem, 6vw, 4rem); font-weight: 900; color: #f59e0b; text-shadow: 0 3px 10px rgba(245, 158, 11, 0.4);">50K+</div>
              <div style="font-size: 1.2rem; color: rgba(255,255,255,0.9); font-weight: 600;">Active Users</div>
            </div>
            <div>
              <div style="font-size: clamp(3rem, 6vw, 4rem); font-weight: 900; color: #ef4444; text-shadow: 0 3px 10px rgba(239, 68, 68, 0.4);">5%</div>
              <div style="font-size: 1.2rem; color: rgba(255,255,255,0.9); font-weight: 600;">Competitive Pricing</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
} else {
  console.error('Root element not found!');
}