"use client";

import { useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { Loader2, Shield, Key, LogOut, Trash2, AlertTriangle } from "lucide-react";

export default function SecuritySettingsPage() {
  const { data: session } = useSession();
  const [changingPassword, setChangingPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const isOAuthUser = session?.user?.image?.includes("google") || false;

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    setChangingPassword(true);
    try {
      const response = await fetch("/api/settings/security/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to change password");
      }

      toast.success("Password changed successfully");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      console.error("Failed to change password:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to change password"
      );
    } finally {
      setChangingPassword(false);
    }
  };

  const handleSignOut = async () => {
    await signOut({ callbackUrl: "/signin" });
  };

  const handleDeleteAccount = async () => {
    toast.error("Account deletion is not yet implemented");
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-3 pb-4 border-b border-brand-accent/20">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-brand/10 to-brand-accent/10 shadow-sm">
          <Shield className="h-6 w-6 text-brand" />
        </div>
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-brand font-playfair-display">
            Security
          </h2>
          <p className="text-sm text-slate-gray">
            Manage your password and security
          </p>
        </div>
      </div>

      {/* Change Password Card */}
      <Card className="wedding-elevated-card border-0 shadow-lg bg-gradient-to-br from-white to-pearl-beige/30">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-brand/10 rounded-lg">
              <Key className="h-5 w-5 text-brand" />
            </div>
            <CardTitle className="text-lg text-brand">Change Password</CardTitle>
          </div>
          <CardDescription className="text-slate-gray">
            Update your password to keep your account secure
          </CardDescription>
        </CardHeader>
        {isOAuthUser ? (
          <CardContent>
            <div className="rounded-lg bg-brand/5 p-4 border border-brand/10">
              <p className="text-sm text-slate-gray">
                You signed in with Google. Password management is handled by
                your Google account.
              </p>
            </div>
          </CardContent>
        ) : (
          <form onSubmit={handlePasswordChange}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="currentPassword" className="text-sm font-medium text-brand">
                  Current Password
                </Label>
                <Input
                  id="currentPassword"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter your current password"
                  required
                  className="h-11 border-brand/20 focus:border-brand focus:ring-brand/20"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="newPassword" className="text-sm font-medium text-brand">
                    New Password
                  </Label>
                  <Input
                    id="newPassword"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="New password"
                    required
                    minLength={8}
                    className="h-11 border-brand/20 focus:border-brand focus:ring-brand/20"
                  />
                  <p className="text-xs text-slate-gray">
                    Min. 8 characters
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-sm font-medium text-brand">
                    Confirm Password
                  </Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm password"
                    required
                    className="h-11 border-brand/20 focus:border-brand focus:ring-brand/20"
                  />
                </div>
              </div>
            </CardContent>
            <CardFooter className="border-t border-brand/10 pt-6 bg-gradient-to-r from-transparent to-brand/5">
              <Button 
                type="submit" 
                disabled={changingPassword} 
                className="w-full sm:w-auto btn-gradient-primary font-inter font-semibold px-8"
              >
                {changingPassword && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Change Password
              </Button>
            </CardFooter>
          </form>
        )}
      </Card>

      {/* Active Sessions Card */}
      <Card className="wedding-elevated-card border-0 shadow-lg bg-gradient-to-br from-white to-pearl-beige/30">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-brand-accent/10 rounded-lg">
              <Shield className="h-5 w-5 text-brand-accent" />
            </div>
            <CardTitle className="text-lg text-brand">Active Sessions</CardTitle>
          </div>
          <CardDescription className="text-slate-gray">
            Manage your active login sessions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg bg-white/50 border border-brand/10">
            <div className="space-y-0.5">
              <p className="font-medium text-brand">Current Session</p>
              <p className="text-sm text-slate-gray truncate">
                {session?.user?.email}
              </p>
            </div>
            <Button 
              variant="outline" 
              onClick={handleSignOut} 
              className="w-full sm:w-auto btn-outline-gold"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Danger Zone Card */}
      <Card className="wedding-elevated-card border-0 shadow-lg bg-gradient-to-br from-white to-red-50/30 border-red-200/50">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-red-100 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-red-600" />
            </div>
            <CardTitle className="text-lg text-red-700">Danger Zone</CardTitle>
          </div>
          <CardDescription className="text-slate-gray">
            Irreversible and destructive actions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg bg-red-50/50 border border-red-200/50">
            <div className="space-y-0.5">
              <p className="font-medium text-red-700">Delete Account</p>
              <p className="text-sm text-slate-gray">
                Permanently delete your account and data
              </p>
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" className="w-full sm:w-auto">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete Account
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="wedding-elevated-card">
                <AlertDialogHeader>
                  <AlertDialogTitle className="text-brand">Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription className="text-slate-gray">
                    This action cannot be undone. This will permanently delete
                    your account and remove all your data from our servers,
                    including all events, guests, and invitations.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter className="flex-col sm:flex-row gap-2">
                  <AlertDialogCancel className="w-full sm:w-auto">Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDeleteAccount}
                    className="w-full sm:w-auto bg-red-600 text-white hover:bg-red-700"
                  >
                    Delete Account
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
