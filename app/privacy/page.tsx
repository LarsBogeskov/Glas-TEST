import Link from 'next/link'

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="mb-8">
        <Link href="/login" className="text-brand-600 hover:text-brand-700 text-sm">← Tilbage til log ind</Link>
      </div>

      <h1 className="text-3xl font-bold mb-2">Privatlivspolitik</h1>
      <p className="text-gray-500 mb-8">Sidst opdateret: 19. marts 2026</p>

      <div className="prose prose-gray max-w-none space-y-6">
        <section>
          <h2 className="text-xl font-semibold">1. Dataansvarlig</h2>
          <p className="text-gray-700">
            Buledoktor A/S (CVR: 12345678), Industrivej 12, 2100 København Ø er dataansvarlig for behandlingen af dine personoplysninger.
            Kontakt: gdpr@buledoktor.dk · Databeskyttelsesrådgiver (DPO): dpo@buledoktor.dk
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">2. Hvilke oplysninger behandler vi?</h2>
          <ul className="list-disc ml-6 text-gray-700 space-y-1">
            <li>Identifikationsoplysninger: navn, email, telefonnummer, adresse</li>
            <li>Køretøjsoplysninger: nummerplade, mærke, model, årstal, stelnummer</li>
            <li>Sag- og reparationshistorik</li>
            <li>Aftale- og bookingoplysninger</li>
            <li>Forsikringsoplysninger (ved forsikringssager)</li>
            <li>Chat-historik med AI-assistent (ved givet samtykke)</li>
            <li>IP-adresse og systemlog (sikkerhed og GDPR-dokumentation)</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold">3. Formål og retsgrundlag</h2>
          <div className="text-gray-700 space-y-2">
            <p><strong>Aftaleudførelse (GDPR art. 6, stk. 1, litra b):</strong> Behandling af dine oplysninger til brug for reparation og servicering af dit køretøj.</p>
            <p><strong>Legitime interesser (art. 6, stk. 1, litra f):</strong> Sikkerhed, forebyggelse af svindel, systemlog til revision.</p>
            <p><strong>Samtykke (art. 6, stk. 1, litra a):</strong> Nyhedsbreve, marketing og AI-chat-historik.</p>
            <p><strong>Retlig forpligtelse (art. 6, stk. 1, litra c):</strong> Bogføringspligt, forsikringskrav.</p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold">4. AI-assistent (EU AI Act)</h2>
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-blue-800 text-sm">
            <p className="font-medium mb-2">Oplysning om AI-system jf. EU AI Act Art. 13</p>
            <p>Vores kundeservice-chatbot er drevet af Claude AI (Anthropic). Systemet er klassificeret som lav-risiko AI-system. Chatbotten:</p>
            <ul className="list-disc ml-4 mt-2 space-y-1">
              <li>Identificerer sig altid som AI</li>
              <li>Giver vejledende – ikke bindende – svar</li>
              <li>Behandler ikke CPR-numre eller betalingsoplysninger</li>
              <li>Er underlagt menneskelig tilsyn af Buledoktors medarbejdere</li>
              <li>Chat-historik kan slettes via GDPR-sidena</li>
            </ul>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold">5. Modtagere</h2>
          <p className="text-gray-700">
            Dine oplysninger deles med: Forsikringsselskaber (ved forsikringssager), IT-leverandører som databehandlere (hosting, Anthropic ved AI-chat).
            Vi sælger aldrig dine personoplysninger.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">6. Opbevaringsperiode</h2>
          <div className="text-gray-700 space-y-1">
            <p>• Kundekonto og sager: 5 år efter afsluttet sag (bogføringshensyn)</p>
            <p>• Chat-historik: Slettes ved din anmodning, dog max 1 år</p>
            <p>• Systemlog/revisionslog: 3 år</p>
            <p>• Markedsføringsamtykke: Indtil tilbagekaldt</p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold">7. Dine rettigheder</h2>
          <div className="text-gray-700 space-y-1">
            <p>Du har ret til: indsigt, berigtigelse, sletning, begrænsning, dataportabilitet og indsigelse.</p>
            <p>Du kan udøve dine rettigheder via portalen under <strong>Mine data (GDPR)</strong> eller ved at kontakte gdpr@buledoktor.dk.</p>
            <p className="mt-2">Klage kan indgives til <strong>Datatilsynet</strong>: dt@datatilsynet.dk · +45 33 19 32 00 · datatilsynet.dk</p>
          </div>
        </section>
      </div>
    </div>
  )
}
