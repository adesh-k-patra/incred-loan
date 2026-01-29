import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { GlassmorphicCard } from "@/components/ui/glassmorphic-card";
import { 
  ArrowLeft,
  Phone,
  MessageCircle,
  Mail,
  Clock,
  User,
  Headphones,
  FileQuestion,
  MessageSquare,
  ExternalLink
} from "lucide-react";

export default function Support() {
  const [, navigate] = useLocation();

  const handleWhatsAppSupport = () => {
    window.open("https://wa.me/918547258015?text=Hello%20InCred%20Support", "_blank");
  };

  const handleCall = () => {
    window.open("tel:+918547258015");
  };

  const handleEmail = () => {
    window.open("mailto:support@incred.com");
  };

  return (
    <div className="min-h-screen bg-gray-50 animate-fade-in">
      {/* Header */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-700 pt-12 pb-6 px-4">
        <div className="flex items-center gap-4 mb-4">
          <Button
            onClick={() => navigate("/home")}
            variant="ghost"
            size="sm"
            className="text-white p-2"
            data-testid="button-back"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h2 className="text-white font-semibold text-xl">Support</h2>
            <p className="text-blue-100 text-sm">We're here to help you</p>
          </div>
        </div>
      </div>

      <div className="px-4 py-6 space-y-6">
        {/* Relationship Manager */}
        <GlassmorphicCard hover className="bg-white">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
              <User className="h-6 w-6 text-orange-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">Your Relationship Manager</h3>
              <p className="text-gray-600 text-sm">Dedicated support for your loan journey</p>
            </div>
          </div>

          <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-lg p-4 mb-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-sm">RM</span>
              </div>
              <div>
                <p className="font-semibold text-gray-800">Rahul Kumar</p>
                <p className="text-gray-600 text-sm">Senior Relationship Manager</p>
              </div>
            </div>
            <p className="text-gray-700 text-sm mb-3">
              "I'm here to guide you through your loan application and ensure you get the best deal."
            </p>
            <div className="flex gap-2">
              <Button
                onClick={handleCall}
                size="sm"
                className="bg-orange-600 text-white flex-1"
                data-testid="button-call-rm"
              >
                <Phone className="h-4 w-4 mr-2" />
                Call Now
              </Button>
              <Button
                onClick={handleWhatsAppSupport}
                size="sm"
                variant="outline"
                className="flex-1"
                data-testid="button-whatsapp-rm"
              >
                <MessageCircle className="h-4 w-4 mr-2" />
                WhatsApp
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-center text-sm">
            <div>
              <p className="text-gray-600">Response Time</p>
              <p className="font-semibold text-gray-800">Within 2 hours</p>
            </div>
            <div>
              <p className="text-gray-600">Available</p>
              <p className="font-semibold text-gray-800">Mon-Sat, 9AM-6PM</p>
            </div>
          </div>
        </GlassmorphicCard>

        {/* Quick Contact Options */}
        <GlassmorphicCard hover className="bg-white">
          <h3 className="font-semibold text-gray-800 mb-4">Quick Contact</h3>
          
          <div className="space-y-3">
            <Button
              onClick={handleWhatsAppSupport}
              variant="ghost"
              className="w-full justify-start p-4 h-auto"
              data-testid="button-whatsapp-support"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <MessageCircle className="h-5 w-5 text-green-600" />
                </div>
                <div className="text-left">
                  <p className="font-medium text-gray-800">WhatsApp Support</p>
                  <p className="text-gray-600 text-sm">Get instant help on WhatsApp</p>
                </div>
              </div>
              <ExternalLink className="h-4 w-4 text-gray-400" />
            </Button>

            <Button
              onClick={handleCall}
              variant="ghost"
              className="w-full justify-start p-4 h-auto"
              data-testid="button-call-support"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Phone className="h-5 w-5 text-blue-600" />
                </div>
                <div className="text-left">
                  <p className="font-medium text-gray-800">Call Support</p>
                  <p className="text-gray-600 text-sm">+91-8547258015</p>
                </div>
              </div>
              <ExternalLink className="h-4 w-4 text-gray-400" />
            </Button>

            <Button
              onClick={handleEmail}
              variant="ghost"
              className="w-full justify-start p-4 h-auto"
              data-testid="button-email-support"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Mail className="h-5 w-5 text-purple-600" />
                </div>
                <div className="text-left">
                  <p className="font-medium text-gray-800">Email Support</p>
                  <p className="text-gray-600 text-sm">support@incred.com</p>
                </div>
              </div>
              <ExternalLink className="h-4 w-4 text-gray-400" />
            </Button>
          </div>
        </GlassmorphicCard>

        {/* FAQ & Help */}
        <GlassmorphicCard hover className="bg-white">
          <h3 className="font-semibold text-gray-800 mb-4">Self Help</h3>
          
          <div className="space-y-3">
            <Button
              variant="ghost"
              className="w-full justify-start p-4 h-auto"
              data-testid="button-faq"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <FileQuestion className="h-5 w-5 text-yellow-600" />
                </div>
                <div className="text-left">
                  <p className="font-medium text-gray-800">FAQs</p>
                  <p className="text-gray-600 text-sm">Find answers to common questions</p>
                </div>
              </div>
            </Button>

            <Button
              variant="ghost"
              className="w-full justify-start p-4 h-auto"
              data-testid="button-live-chat"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                  <MessageSquare className="h-5 w-5 text-indigo-600" />
                </div>
                <div className="text-left">
                  <p className="font-medium text-gray-800">Live Chat</p>
                  <p className="text-gray-600 text-sm">Chat with our support team</p>
                </div>
              </div>
            </Button>
          </div>
        </GlassmorphicCard>

        {/* Office Hours */}
        <GlassmorphicCard className="bg-gradient-to-r from-blue-50 to-indigo-50">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Clock className="h-5 w-5 text-blue-600" />
            </div>
            <h3 className="font-semibold text-gray-800">Support Hours</h3>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Monday - Friday</span>
              <span className="font-medium text-gray-800">9:00 AM - 6:00 PM</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Saturday</span>
              <span className="font-medium text-gray-800">10:00 AM - 4:00 PM</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Sunday</span>
              <span className="font-medium text-gray-800">Emergency only</span>
            </div>
          </div>
        </GlassmorphicCard>

        {/* Emergency Contact */}
        <GlassmorphicCard className="bg-gradient-to-r from-red-50 to-orange-50 border-red-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <Headphones className="h-5 w-5 text-red-600" />
            </div>
            <h3 className="font-semibold text-gray-800">Emergency Contact</h3>
          </div>
          <p className="text-gray-700 text-sm mb-3">
            For urgent loan-related issues, call our 24/7 helpline
          </p>
          <Button
            onClick={() => window.open("tel:+911800123456")}
            className="w-full bg-red-600 text-white py-3 rounded-lg font-semibold"
            data-testid="button-emergency-contact"
          >
            <Phone className="h-4 w-4 mr-2" />
            Call Emergency: 1800-123-456
          </Button>
        </GlassmorphicCard>
      </div>
    </div>
  );
}