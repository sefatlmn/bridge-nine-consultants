import { Card, CardContent } from '@workspace/bridge-nine-design-system/components/ui/card';
import { Button } from '@workspace/bridge-nine-design-system/components/ui/button';
import { AlertCircle } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[100dvh] w-full flex items-center justify-center bg-background">
      <Card className="w-full max-w-md mx-4">
        <CardContent className="pt-6">
          <div className="flex mb-4 gap-2">
            <AlertCircle className="h-8 w-8 text-destructive" />
            <h1 className="font-display text-2xl font-bold text-foreground">
              404 Page Not Found
            </h1>
          </div>

          <p className="mt-4 text-sm text-muted-foreground">
            This page isn’t available. Return home to continue exploring Bridge Nine.
          </p>
          <Button asChild className="mt-6" data-testid="link-notfound-home"><a href={import.meta.env.BASE_URL}>Return home</a></Button>
        </CardContent>
      </Card>
    </div>
  );
}
