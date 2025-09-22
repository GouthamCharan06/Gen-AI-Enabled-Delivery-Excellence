import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";


const ROLES_ALLOWED_TO_AUTH = ["ADMIN", "MANAGER", "USER"];



export default withAuth(
  function middleware(req) {
    if (req.nextUrl.pathname === '/') {
      return NextResponse.redirect(new URL("/login", req.url)); // Redirect to login directly
    }
      return NextResponse.next(); 

    
  },
  {
     callbacks: {
     authorized: () => true, // Allow all users regardless of role or token
   },
 }

);


export const config = {
  matcher: ["/dashboard/:path*", "/portal/:path*", "/"],
};

// export default withAuth(
//   function middleware(req) {

//     console.log("Token: ", req.nextauth.token);
   
//     if(req.nextUrl.pathname === '/' && req.nextauth.token){
//       return NextResponse.redirect(new URL("/portal", req.url));
//     }

//     if (req.nextUrl.pathname.startsWith("/portal") && !req.nextauth.token) {
//       return NextResponse.redirect(new URL("/", req.url));
//     } 
    
//     if (
//       req.nextUrl.pathname.startsWith("/dashboard") &&
//       req.nextauth.token?.role !== "ADMIN" &&
//       req.nextauth.token?.role !== "MANAGER"
//     ) {
//       return NextResponse.redirect(new URL("/portal", req.url));
//     }


//   },
//   {
//     callbacks: {
//       authorized: ({ token }) =>
//         token?.role !== undefined && ROLES_ALLOWED_TO_AUTH.includes(token.role),
//     },
//   }
// );

// if (req.nextUrl.pathname.startsWith("/dashboard")) {
    //   return NextResponse.next(); // Allow access to dashboard unconditionally
    // }





// export default withAuth(
//   function middleware(req) {
//     console.log("🔍 Middleware triggered! Checking token...");
//     console.log("Token:", req.nextauth.token);

//     const token = req.nextauth.token;

//     if (token) {
//       console.log("✅ Token exists! Allowing access.");
//       if (req.nextUrl.pathname === "/") {
//         return NextResponse.redirect(new URL("/portal", req.url));
//       }
//       return NextResponse.next();
//     }

//     console.log("❌ No token found! Redirecting to /login...");
//     if (!token && req.nextUrl.pathname !== "/login") {
//       return NextResponse.redirect(new URL("/login", req.url));
//     }
//   },
//   {
//     callbacks: {
//       authorized: ({ token }) => {
//         console.log("🔑 Checking authorization callback. Token:", token);
//         return !!token; // Allow access only if token exists
//       },
//     },
//   }
// );

// export const config = {
//   matcher: ["/portal/:path*", "/dashboard/:path*", "/"],
// };


// import { withAuth } from "next-auth/middleware";
// import { NextResponse } from "next/server";






// export default withAuth(function middleware(req) {
//   console.log('Token:', req.nextauth.token); // Add this to debug
  
//   if (req.nextUrl.pathname === '/' && req.nextauth.token) {
//     return NextResponse.redirect(new URL("/portal", req.url));
//   }

//   if (req.nextUrl.pathname.startsWith("/portal") && !req.nextauth.token) {
//     return NextResponse.redirect(new URL("/", req.url));
//   }
  
//   // Other conditions
// }, {
//   callbacks: {
//     authorized: ({ token }) => token?.role !== undefined && ROLES_ALLOWED_TO_AUTH.includes(token.role),
//   },
// });
















