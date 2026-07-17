import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import sql from './db';

export const authOptions: NextAuthOptions = {
  session: { strategy: 'jwt' },
  pages: { signIn: '/portal' },
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        // Check admin first
        const admins = await sql(
          'SELECT * FROM impact_admin_users WHERE (email=$1 OR username=$1) AND is_active=TRUE LIMIT 1',
          [credentials.email]
        );
        if (admins.length > 0) {
          const admin = admins[0];
          const valid = await bcrypt.compare(credentials.password, admin.password_hash);
          if (valid) {
            await sql('UPDATE impact_admin_users SET last_login=NOW() WHERE id=$1', [admin.id]);
            return { id: String(admin.id), name: admin.full_name, email: admin.email, role: 'admin' };
          }
        }

        // Check regular users
        const users = await sql(
          'SELECT * FROM impact_users WHERE email=$1 AND is_active=TRUE LIMIT 1',
          [credentials.email]
        );
        if (users.length > 0) {
          const user = users[0];
          const valid = await bcrypt.compare(credentials.password, user.password_hash);
          if (valid) {
            await sql('UPDATE impact_users SET last_login=NOW() WHERE id=$1', [user.id]);
            return { id: String(user.id), name: `${user.first_name} ${user.last_name}`, email: user.email, role: 'user' };
          }
        }
        return null;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.role = (user as any).role;
      return token;
    },
    async session({ session, token }) {
      if (session.user) (session.user as any).role = token.role;
      return session;
    },
  },
};
