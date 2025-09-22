


// import { NextAuthOptions } from "next-auth";
// import GoogleProvider from "next-auth/providers/google";
// import AzureADProvider from "next-auth/providers/azure-ad";
// import { PrismaAdapter } from "@auth/prisma-adapter";
// import { Adapter } from "next-auth/adapters";
// import prisma from "@/lib/prisma";

// export const authOptions: NextAuthOptions = {
//   adapter: PrismaAdapter(prisma) as Adapter,
//   providers: [
//     GoogleProvider({
//       clientId: process.env.GOOGLE_CLIENT_ID as string,
//       clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
//     }),
//     AzureADProvider({
//       clientId: process.env.AZURE_CLIENT_ID as string,
//       clientSecret: process.env.AZURE_CLIENT_SECRET as string,
//       tenantId: process.env.AZURE_TENANT_ID,
//       authorization: {
//         url: `https://login.microsoftonline.com/${process.env.AZURE_TENANT_ID}/oauth2/v2.0/authorize`,
//         params: {
//           scope: "openid profile email",
//         },
//       },
//     }),
//   ],
//   secret: process.env.NEXTAUTH_SECRET as string,
//   pages: {
//     signIn: "/login",
//   },
//   session: {
//     strategy: "jwt",
//   },
//   jwt: {
//     secret: process.env.NEXTAUTH_JWT_SECRET as string,
//   },
//   callbacks: {
//     async signIn({ user, account }) {
//       console.log("🔍 Debugging signIn Callback:", user, account);
    
//       if (!user.email) {
//         console.error("❌ No email provided.");
//         throw new Error("Email is required for authentication.");
//       }
    
//       // Check if user already exists
//       let existingUser = await prisma.user.findUnique({
//         where: { email: user.email },
//       });
    
//       // If the user doesn't exist, create a new user
//       if (!existingUser) {
//         console.log("🆕 User does not exist. Creating new user...");
//         existingUser = await prisma.user.create({
//           data: {
//             email: user.email,
//             name: user.name || "Unknown User",
//           },
//         });
//       }
    
//       // If the account exists from another provider, link it to the existing user
//       if (account) {
//         // Check if the account is already linked
//         const linkedAccount = await prisma.account.findUnique({
//           where: {
//             provider_providerAccountId: {
//               provider: account.provider,
//               providerAccountId: account.providerAccountId,
//             },
//           },
//         });
    
//         if (!linkedAccount) {
//           // Link the new provider account to the user if it's not already linked
//           await prisma.account.create({
//             data: {
//               userId: existingUser.id,
//               provider: account.provider,
//               providerAccountId: account.providerAccountId,
//               access_token: account.access_token,
//               refresh_token: account.refresh_token,
//               type: "oauth",
//             },
//           });
//         }
//       }
    
//       return true;
//     }
//     ,

//     async jwt({ token, user, profile }) {
//       console.log("🔍 Debugging JWT Callback:", profile);

//       if (user) {
//         token.role = user.role;
//         token.email = user.email || profile?.email;
//         token.name = user.name || profile?.name || "Unknown User"; // Ensure name is set
//       }
//       return token;
//     },

//     async session({ session, token }) {
//       console.log("🔍 Debugging Session Callback:", token);

//       if (session.user) {
//         session.user.role = token.role;
//         session.user.email = token.email;
//         session.user.name = token.name; // Ensure name is passed to session
//       }
//       return session;
//     },
//   },
// };


import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import AzureADProvider from "next-auth/providers/azure-ad";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { Adapter } from "next-auth/adapters";
import prisma from "@/lib/prisma";
import toast from "react-hot-toast";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as Adapter,
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    }),
    AzureADProvider({
      clientId: process.env.AZURE_CLIENT_ID as string,
      clientSecret: process.env.AZURE_CLIENT_SECRET as string,
      tenantId: process.env.AZURE_TENANT_ID,
      authorization: {
        url: `https://login.microsoftonline.com/${process.env.AZURE_TENANT_ID}/oauth2/v2.0/authorize`,
        params: {
          scope: "openid profile email",
        },
      },
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET as string,
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  jwt: {
    secret: process.env.NEXTAUTH_JWT_SECRET as string,
  },
  callbacks: {
    async signIn({ user, account }) {
      console.log("🔍 Debugging signIn Callback:", user, account);

      if (!user.email) {
        console.error("❌ No email provided.");
        throw new Error("Email is required for authentication.");
      }

      let existingUser = await prisma.user.findUnique({
        where: { email: user.email },
        include: { accounts: true },
      });

      if (!existingUser) {
        console.log("🆕 User does not exist. Creating new user...");
        existingUser = await prisma.user.create({
          data: {
            email: user.email,
            name: user.name || "Unknown User",
            accounts: {
              create: {
                provider: account?.provider ?? "unknown",
                providerAccountId: account?.providerAccountId ?? "unknown",
                access_token: account?.access_token ?? null,
                refresh_token: account?.refresh_token ?? null,
                type: "oauth",
              },
            },
          },
          include: { accounts: true },
        });
      } else if (account) {
        const linkedAccount = existingUser.accounts.find(
          (acc) => acc.provider === account.provider && acc.providerAccountId === account.providerAccountId
        );

        if (!linkedAccount) {
          console.log("🔗 Linking new provider account to existing user...");
          await prisma.account.create({
            data: {
              userId: existingUser.id,
              provider: account.provider,
              providerAccountId: account.providerAccountId,
              access_token: account.access_token ?? null,
              refresh_token: account.refresh_token ?? null,
              type: "oauth",
            },
          });
        }
      }

      return true;
    },
    
    async jwt({ token, user, account }) {
      console.log("🔍 Debugging JWT Callback:", token);

      if (user) {
        const existingUser = await prisma.user.findUnique({
          where: { email: user.email || "Email not defined" },
          include: { accounts: true },
        });

        if (existingUser) {
          token.role = existingUser.role;
          token.email = existingUser.email;
          token.name = existingUser.name;
        }
      }

      return token;
    },
    
    async session({ session, token }) {
      console.log("🔍 Debugging Session Callback:", token);
      
      if (session.user) {
        session.user.role = token.role;
        session.user.email = token.email;
        session.user.name = token.name;
      }
      return session;
    },
  },
};
