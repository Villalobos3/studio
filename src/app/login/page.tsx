'use client';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ShieldCheck } from 'lucide-react';
import { useAuth, useFirebaseAuth } from '@/firebase';
import {
  GoogleAuthProvider,
  signInWithPopup,
} from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

const provider = new GoogleAuthProvider();

export default function Login() {
  const { user, loading } = useAuth();
  const auth = useFirebaseAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      router.push('/dashboard');
    }
  }, [user, router]);

  const handleSignIn = async () => {
    if (!auth) return;
    try {
      await signInWithPopup(auth, provider);
      router.push('/dashboard');
    } catch (error) {
      console.error('Error signing in with Google', error);
    }
  };
  
  if (loading || user) {
    return <div className="flex min-h-screen items-center justify-center bg-background">Cargando...</div>;
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
       <div className="mb-8 text-center">
            <div className="inline-block rounded-full bg-primary/10 p-4">
                <ShieldCheck className="h-12 w-12 text-primary" />
            </div>
            <h1 className="mt-4 text-4xl font-bold tracking-tighter text-foreground">
                Aguilas Analyzer
            </h1>
            <p className="text-muted-foreground">
                Advanced Scouting & Analytics Platform
            </p>
        </div>
      <Card className="w-full max-w-sm border-border bg-card/50 backdrop-blur-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-xl">
            Bienvenido de nuevo
          </CardTitle>
          <CardDescription>
            Inicia sesión para acceder a tu dashboard
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="default" size="lg" className="w-full" onClick={handleSignIn}>
            Iniciar sesión con Google
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
