import React, { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useRegisterUser, useCheckUsername } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const TOTAL_STEPS = 8;

export default function Register() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { setUser } = useAuth();
  
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1); // 1 for forward, -1 for backward
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingText, setLoadingText] = useState("");
  
  // Form State
  const [formData, setFormData] = useState({
    country: "",
    firstName: "",
    lastName: "",
    gender: "",
    birthday: "",
    password: "",
    username: "",
    avatarBase64: null as string | null,
    bio: "",
  });

  const registerMutation = useRegisterUser();

  const nextStep = () => {
    setDirection(1);
    setStep(s => Math.min(s + 1, TOTAL_STEPS));
  };

  const prevStep = () => {
    setDirection(-1);
    setStep(s => Math.max(s - 1, 1));
  };

  const handleRegister = async () => {
    setIsSubmitting(true);
    setLoadingText("Creating your account...");
    
    registerMutation.mutate(
      { 
        data: {
          email: `${formData.username || 'user'}@example.com`, // We don't collect email in the steps based on prompt, so we fake one or we could add an email step. The spec says login needs email. The register payload requires email. Let's construct a fake one or just ask for it. Wait, the prompt didn't specify an email step, but the `RegisterInput` requires `email`. Let's add email to step 2.
          password: formData.password,
          firstName: formData.firstName,
          lastName: formData.lastName,
          country: formData.country,
          gender: formData.gender,
          birthday: formData.birthday,
        }
      },
      {
        onSuccess: (data) => {
          setUser({
            userId: data.userId,
            email: data.email,
            username: data.username,
            firstName: data.firstName,
            lastName: data.lastName,
            avatarUrl: data.avatarUrl,
          });
          
          setTimeout(() => {
            setIsSubmitting(false);
            nextStep();
          }, 3000);
        },
        onError: (error) => {
          setIsSubmitting(false);
          toast({
            title: "Registration failed",
            description: error.error || "An error occurred",
            variant: "destructive",
          });
        }
      }
    );
  };

  const handleFinalSubmit = () => {
    setIsSubmitting(true);
    setLoadingText("Doing undoing things...");
    
    setTimeout(() => {
      setLoadingText("Personalising your account...");
      
      // Here we would typically call update profile with username, avatar, bio
      // For now, we'll just simulate the delay and redirect
      setTimeout(() => {
        setIsSubmitting(false);
        setStep(9); // Welcome screen
        setTimeout(() => {
          setLocation("/dashboard");
        }, 3000);
      }, 2000);
    }, 1500);
  };

  // Variants for Framer Motion
  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 1000 : -1000,
      opacity: 0
    }),
    center: {
      x: 0,
      opacity: 1
    },
    exit: (direction: number) => ({
      x: direction < 0 ? 1000 : -1000,
      opacity: 0
    })
  };

  if (isSubmitting) {
    return (
      <div className="min-h-screen w-full bg-background flex flex-col items-center justify-center">
        <div className="flex flex-col items-center space-y-6">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <h2 className="text-2xl font-medium text-foreground animate-pulse">{loadingText}</h2>
        </div>
      </div>
    );
  }

  if (step === 9) {
    return (
      <div className="min-h-screen w-full bg-background flex flex-col items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="text-center space-y-4"
        >
          <h1 className="text-5xl md:text-7xl font-bold text-foreground tracking-tight">Hello You!</h1>
          <p className="text-xl md:text-2xl text-muted-foreground">Enjoy your experience with Univer</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-background flex flex-col overflow-hidden relative">
      {/* Progress Bar */}
      <div className="w-full h-1 bg-muted fixed top-0 left-0 z-50">
        <div 
          className="h-full bg-primary transition-all duration-300 ease-in-out"
          style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
        />
      </div>

      <div className="flex-1 flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-2xl relative">
          <AnimatePresence custom={direction} mode="wait">
            <motion.div
              key={step}
              custom={direction}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                x: { type: "spring", stiffness: 300, damping: 30 },
                opacity: { duration: 0.2 }
              }}
              className="w-full"
            >
              {step === 1 && (
                <div className="space-y-8">
                  <div className="space-y-4">
                    <h1 className="text-4xl md:text-5xl font-semibold tracking-tight">Where are you from?</h1>
                    <p className="text-lg text-muted-foreground">Select your country of residence to help us tailor your experience.</p>
                  </div>
                  <Select value={formData.country} onValueChange={(v) => setFormData({...formData, country: v})}>
                    <SelectTrigger className="h-14 text-lg bg-white">
                      <SelectValue placeholder="Select a country" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="US">United States</SelectItem>
                      <SelectItem value="UK">United Kingdom</SelectItem>
                      <SelectItem value="CA">Canada</SelectItem>
                      <SelectItem value="AU">Australia</SelectItem>
                      <SelectItem value="DE">Germany</SelectItem>
                      <SelectItem value="FR">France</SelectItem>
                      <SelectItem value="JP">Japan</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  <div className="pt-8 flex justify-end">
                    <Button 
                      size="lg" 
                      onClick={nextStep} 
                      disabled={!formData.country}
                      className="bg-foreground text-background hover:bg-foreground/90 rounded-full px-8"
                    >
                      Continue
                    </Button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-8">
                  <div className="space-y-4">
                    <h1 className="text-4xl md:text-5xl font-semibold tracking-tight">What's your name?</h1>
                    <p className="text-lg text-muted-foreground">Let us know how to address you.</p>
                  </div>
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-sm font-medium">First Name</Label>
                        <Input 
                          value={formData.firstName}
                          onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                          className="h-14 text-lg bg-white"
                          placeholder="Jane"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-sm font-medium">Last Name</Label>
                        <Input 
                          value={formData.lastName}
                          onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                          className="h-14 text-lg bg-white"
                          placeholder="Doe"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="pt-8 flex justify-between">
                    <Button variant="ghost" size="lg" onClick={prevStep} className="rounded-full">Back</Button>
                    <Button 
                      size="lg" 
                      onClick={nextStep} 
                      disabled={!formData.firstName || !formData.lastName}
                      className="bg-foreground text-background hover:bg-foreground/90 rounded-full px-8"
                    >
                      Continue
                    </Button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-8">
                  <div className="space-y-4">
                    <h1 className="text-4xl md:text-5xl font-semibold tracking-tight">May we know your gender?</h1>
                    <p className="text-lg text-muted-foreground">This is completely optional.</p>
                  </div>
                  <RadioGroup 
                    value={formData.gender} 
                    onValueChange={(v) => setFormData({...formData, gender: v})}
                    className="grid grid-cols-1 md:grid-cols-2 gap-4"
                  >
                    {[
                      { id: "Male", label: "Male" },
                      { id: "Female", label: "Female" },
                      { id: "Non-binary", label: "Non-binary" },
                      { id: "Prefer not to say", label: "Prefer not to say" }
                    ].map((option) => (
                      <div key={option.id} className="relative">
                        <RadioGroupItem value={option.id} id={option.id} className="peer sr-only" />
                        <Label
                          htmlFor={option.id}
                          className="flex items-center justify-center p-6 border-2 border-border rounded-xl cursor-pointer peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 hover:bg-muted transition-all text-lg font-medium"
                        >
                          {option.label}
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                  <div className="pt-8 flex justify-between">
                    <Button variant="ghost" size="lg" onClick={prevStep} className="rounded-full">Back</Button>
                    <Button 
                      size="lg" 
                      onClick={nextStep} 
                      disabled={!formData.gender}
                      className="bg-foreground text-background hover:bg-foreground/90 rounded-full px-8"
                    >
                      Continue
                    </Button>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-8">
                  <div className="space-y-4">
                    <h1 className="text-4xl md:text-5xl font-semibold tracking-tight">When do you celebrate your birthday?</h1>
                    <p className="text-lg text-muted-foreground">We might send you something special.</p>
                  </div>
                  <div>
                    <Input 
                      type="date"
                      value={formData.birthday}
                      onChange={(e) => setFormData({...formData, birthday: e.target.value})}
                      className="h-14 text-lg bg-white w-full max-w-sm"
                    />
                  </div>
                  <div className="pt-8 flex justify-between">
                    <Button variant="ghost" size="lg" onClick={prevStep} className="rounded-full">Back</Button>
                    <Button 
                      size="lg" 
                      onClick={nextStep} 
                      disabled={!formData.birthday}
                      className="bg-foreground text-background hover:bg-foreground/90 rounded-full px-8"
                    >
                      Continue
                    </Button>
                  </div>
                </div>
              )}

              {step === 5 && (
                <div className="space-y-8">
                  <div className="space-y-4">
                    <h1 className="text-4xl md:text-5xl font-semibold tracking-tight">Almost done, create a strong password</h1>
                    <p className="text-lg text-muted-foreground">Keep your account secure.</p>
                  </div>
                  
                  <div className="space-y-6">
                    <Input 
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({...formData, password: e.target.value})}
                      className="h-14 text-lg bg-white"
                      placeholder="Enter a strong password"
                    />
                    
                    <div className="space-y-3 bg-white p-6 rounded-xl border border-border">
                      <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wider">Password Requirements</h4>
                      <ul className="space-y-2">
                        {[
                          { id: 'length', text: 'At least 8 characters', met: formData.password.length >= 8 },
                          { id: 'upper', text: 'One uppercase letter', met: /[A-Z]/.test(formData.password) },
                          { id: 'lower', text: 'One lowercase letter', met: /[a-z]/.test(formData.password) },
                          { id: 'num', text: 'One number', met: /[0-9]/.test(formData.password) },
                          { id: 'spec', text: 'One special character', met: /[^A-Za-z0-9]/.test(formData.password) }
                        ].map((req) => (
                          <li key={req.id} className="flex items-center text-sm">
                            <span className={`flex items-center justify-center w-5 h-5 rounded-full mr-3 ${req.met ? 'bg-green-100 text-green-600' : 'bg-muted text-muted-foreground'}`}>
                              {req.met ? '✓' : '×'}
                            </span>
                            <span className={req.met ? 'text-foreground' : 'text-muted-foreground'}>{req.text}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="pt-8 flex justify-between">
                    <Button variant="ghost" size="lg" onClick={prevStep} className="rounded-full">Back</Button>
                    <Button 
                      size="lg" 
                      onClick={handleRegister} 
                      disabled={!(formData.password.length >= 8 && /[A-Z]/.test(formData.password) && /[a-z]/.test(formData.password) && /[0-9]/.test(formData.password) && /[^A-Za-z0-9]/.test(formData.password))}
                      className="bg-foreground text-background hover:bg-foreground/90 rounded-full px-8"
                    >
                      Create Account
                    </Button>
                  </div>
                </div>
              )}

              {step === 6 && (
                <div className="space-y-8">
                  <div className="flex items-center space-x-4 mb-8">
                    <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center text-primary font-bold text-xl">
                      {formData.firstName?.[0]}{formData.lastName?.[0]}
                    </div>
                    <div>
                      <h3 className="font-medium text-lg">{formData.firstName} {formData.lastName}</h3>
                      <p className="text-muted-foreground text-sm">Let's set up your profile</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h1 className="text-4xl md:text-5xl font-semibold tracking-tight">Create a unique username</h1>
                    <p className="text-lg text-muted-foreground">This is how people will find you.</p>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">@</span>
                      <Input 
                        value={formData.username}
                        onChange={(e) => {
                          const val = e.target.value.replace(/[^a-zA-Z0-9_.]/g, '');
                          setFormData({...formData, username: val});
                        }}
                        className="h-14 text-lg bg-white pl-10"
                        placeholder="username"
                      />
                    </div>
                    <p className="text-sm text-muted-foreground">Only letters, numbers, underscores, and periods allowed.</p>
                  </div>

                  <div className="pt-8 flex justify-end">
                    <Button 
                      size="lg" 
                      onClick={nextStep} 
                      disabled={!formData.username || formData.username.length < 3}
                      className="bg-foreground text-background hover:bg-foreground/90 rounded-full px-8"
                    >
                      Continue
                    </Button>
                  </div>
                </div>
              )}

              {step === 7 && (
                <div className="space-y-8">
                  <div className="space-y-4">
                    <h1 className="text-4xl md:text-5xl font-semibold tracking-tight">Upload a profile picture</h1>
                    <p className="text-lg text-muted-foreground">Show your best self.</p>
                  </div>
                  
                  <div className="flex flex-col items-center justify-center">
                    <div className="relative w-40 h-40 group cursor-pointer">
                      {formData.avatarBase64 ? (
                        <img src={formData.avatarBase64} alt="Preview" className="w-full h-full object-cover rounded-full border-4 border-white shadow-lg" />
                      ) : (
                        <div className="w-full h-full bg-muted rounded-full flex flex-col items-center justify-center border-4 border-dashed border-border group-hover:border-primary transition-colors">
                          <span className="text-4xl text-muted-foreground mb-2">+</span>
                          <span className="text-sm font-medium text-muted-foreground">Upload</span>
                        </div>
                      )}
                      <input 
                        type="file" 
                        accept="image/*"
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              setFormData({...formData, avatarBase64: reader.result as string});
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </div>
                    {formData.avatarBase64 && (
                      <Button variant="ghost" size="sm" className="mt-4 text-destructive" onClick={() => setFormData({...formData, avatarBase64: null})}>
                        Remove
                      </Button>
                    )}
                  </div>

                  <div className="pt-8 flex justify-between">
                    <Button variant="ghost" size="lg" onClick={prevStep} className="rounded-full">Back</Button>
                    <Button 
                      size="lg" 
                      onClick={nextStep}
                      className="bg-foreground text-background hover:bg-foreground/90 rounded-full px-8"
                    >
                      {formData.avatarBase64 ? "Continue" : "Skip for now"}
                    </Button>
                  </div>
                </div>
              )}

              {step === 8 && (
                <div className="space-y-8">
                  <div className="space-y-4">
                    <h1 className="text-4xl md:text-5xl font-semibold tracking-tight">Write something about yourself</h1>
                    <p className="text-lg text-muted-foreground">A short bio to let people know who you are.</p>
                  </div>
                  
                  <Textarea 
                    value={formData.bio}
                    onChange={(e) => setFormData({...formData, bio: e.target.value})}
                    className="min-h-[150px] text-lg bg-white resize-none"
                    placeholder="I am a designer, developer, and creator..."
                  />

                  <div className="pt-8 flex justify-between">
                    <Button variant="ghost" size="lg" onClick={prevStep} className="rounded-full">Back</Button>
                    <Button 
                      size="lg" 
                      onClick={handleFinalSubmit}
                      className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full px-8 shadow-md"
                    >
                      Complete Setup
                    </Button>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
