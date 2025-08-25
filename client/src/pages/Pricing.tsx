import { Header } from '@/components/header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calculator, Home, Shield, Zap } from 'lucide-react';

export default function Pricing() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-secondary mb-4" data-testid="text-pricing-title">
            Inspection Pricing
          </h1>
          <p className="text-lg text-muted" data-testid="text-pricing-subtitle">
            Transparent, competitive pricing for professional home inspection services
          </p>
        </div>

        {/* Single-Family / Townhome */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Home className="mr-2 h-5 w-5" />
              Single-Family / Townhome
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="text-sm text-gray-600 mb-1">Base SFR ≤ 2,000 sq ft</div>
                <div className="text-2xl font-bold text-primary">$645</div>
              </div>
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="text-sm text-gray-600 mb-1">2,001–3,000 sq ft</div>
                <div className="text-2xl font-bold text-primary">$695</div>
              </div>
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="text-sm text-gray-600 mb-1">3,001–4,000 sq ft</div>
                <div className="text-2xl font-bold text-primary">$795</div>
              </div>
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="text-sm text-gray-600 mb-1">&gt;4,000 sq ft</div>
                <div className="text-2xl font-bold text-primary">+$75 / 500 sq ft</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Value Bundles */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Shield className="mr-2 h-5 w-5" />
              Value Bundles (SFR)
              <Badge className="ml-2 bg-green-100 text-green-800">Popular</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="bg-green-50 p-4 rounded-lg border-2 border-green-200">
                <div className="text-sm text-gray-600 mb-1">General + Licensed Roof (C-39)</div>
                <div className="text-2xl font-bold text-green-700">$990</div>
              </div>
              <div className="bg-green-50 p-4 rounded-lg border-2 border-green-200">
                <div className="text-sm text-gray-600 mb-1">General + WDO/Termite (Branch 3 partner)</div>
                <div className="text-2xl font-bold text-green-700">$945</div>
              </div>
              <div className="bg-green-50 p-4 rounded-lg border-2 border-green-200">
                <div className="text-sm text-gray-600 mb-1">General + Roof + WDO (All-in-One Day)</div>
                <div className="text-2xl font-bold text-green-700">$1,275</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Condo / TIC */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Condo / TIC</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="bg-purple-50 p-4 rounded-lg">
                <div className="text-sm text-gray-600 mb-1">Condo – interior only</div>
                <div className="text-2xl font-bold text-purple-700">$595</div>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg">
                <div className="text-sm text-gray-600 mb-1">Condo General + WDO</div>
                <div className="text-2xl font-bold text-purple-700">$895</div>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg">
                <div className="text-sm text-gray-600 mb-1">Condo Roof & Exterior</div>
                <div className="text-2xl font-bold text-purple-700">$1,195</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Multi-Unit */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Multi-Unit</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-orange-50 p-4 rounded-lg">
                <div className="text-sm text-gray-600 mb-1">2–4 Units – Building + 1 unit</div>
                <div className="text-2xl font-bold text-orange-700">$1,095</div>
              </div>
              <div className="bg-orange-50 p-4 rounded-lg">
                <div className="text-sm text-gray-600 mb-1">"Investor Light" (major systems)</div>
                <div className="text-2xl font-bold text-orange-700">$695</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Individual Services */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Licensed Roof (C-39 partner)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span>Roof-only (SFR)</span>
                  <span className="font-bold">$625</span>
                </div>
                <div className="flex justify-between">
                  <span>Roof + Exterior + Thermal</span>
                  <span className="font-bold">$885</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>WDO / Termite (Branch 3 partner)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span>SFR WDO report</span>
                  <span className="font-bold">$295</span>
                </div>
                <div className="flex justify-between">
                  <span>Condo WDO (interior)</span>
                  <span className="font-bold">$195</span>
                </div>
                <div className="flex justify-between">
                  <span>Multi-family / Commercial</span>
                  <span className="font-bold">$495+</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Environmental & Specialty */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Zap className="mr-2 h-5 w-5" />
              Environmental & Specialty Services
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="flex justify-between p-3 bg-gray-50 rounded">
                <span>Radon (48-hr CRM)</span>
                <span className="font-bold">$205</span>
              </div>
              <div className="flex justify-between p-3 bg-gray-50 rounded">
                <span>Sewer scope</span>
                <span className="font-bold">$275–$350</span>
              </div>
              <div className="flex justify-between p-3 bg-gray-50 rounded">
                <span>Mold air sampling</span>
                <span className="font-bold">$249</span>
              </div>
              <div className="flex justify-between p-3 bg-gray-50 rounded">
                <span>Asbestos sampling</span>
                <span className="font-bold">$225</span>
              </div>
              <div className="flex justify-between p-3 bg-gray-50 rounded">
                <span>Lead testing (screen)</span>
                <span className="font-bold">$125</span>
              </div>
              <div className="flex justify-between p-3 bg-gray-50 rounded">
                <span>Pool / Spa check</span>
                <span className="font-bold">$195</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Modifiers & Additional Fees */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Modifiers</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span>Age adder (pre-1950)</span>
                  <span className="font-bold">$75</span>
                </div>
                <div className="flex justify-between">
                  <span>Age adder (pre-1920)</span>
                  <span className="font-bold">$125</span>
                </div>
                <div className="flex justify-between">
                  <span>Crawlspace difficulty</span>
                  <span className="font-bold">+ $75–$125</span>
                </div>
                <div className="flex justify-between">
                  <span>ADU / extra unit on SFR</span>
                  <span className="font-bold">+ $150–$200</span>
                </div>
                <div className="flex justify-between">
                  <span>Detached structure</span>
                  <span className="font-bold">$85</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Policies & Fees</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span>Re-inspection (our report items)</span>
                  <span className="font-bold">$145 / trip</span>
                </div>
                <div className="flex justify-between">
                  <span>Rush delivery</span>
                  <span className="font-bold text-green-600">Included</span>
                </div>
                <div className="flex justify-between">
                  <span>Weekends</span>
                  <span className="font-bold">$50</span>
                </div>
                <div className="flex justify-between">
                  <span>Distance & tolls</span>
                  <span className="font-bold">$2.00/mi + tolls at cost</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Call to Action */}
        <div className="mt-12 text-center bg-primary text-white p-8 rounded-lg">
          <Calculator className="mx-auto h-12 w-12 mb-4" />
          <h3 className="text-2xl font-bold mb-2">Ready to get started?</h3>
          <p className="text-blue-100 mb-4">
            Request an inspection and get an instant price estimate based on your property details
          </p>
        </div>
      </div>
    </div>
  );
}