
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function SettingsPage() {
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h1 className="text-3xl font-bold tracking-tight mb-6 font-headline">Settings</h1>
      <Card>
        <CardHeader>
          <CardTitle>Platform Settings</CardTitle>
          <CardDescription>
            Manage general settings for your application. More options will be added here in the future. This page is currently active.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">There are currently no settings to configure.</p>
        </CardContent>
      </Card>
    </div>
  );
}
