'use client';

import { MapPin, Phone, StickyNote } from 'lucide-react';

export interface AddressFormValue {
    phone: string;
    area: string;
    street: string;
    note: string;
}

interface AddressFormProps {
    value: AddressFormValue;
    onChange: (next: AddressFormValue) => void;
}

export function AddressForm({ value, onChange }: AddressFormProps) {
    const update = <K extends keyof AddressFormValue>(
        key: K,
        fieldValue: AddressFormValue[K],
    ) => onChange({ ...value, [key]: fieldValue });

    return (
        <section className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
            <h2 className="flex items-center gap-2 font-heading text-sm font-bold uppercase tracking-wide text-stone-800">
                <MapPin className="h-4 w-4 text-orange-500" />
                Delivery details
            </h2>

            <div className="mt-3 space-y-3">
                <div>
                    <label
                        htmlFor="phone"
                        className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-stone-700"
                    >
                        <Phone className="h-3.5 w-3.5 text-stone-400" />
                        Mobile number
                    </label>
                    <input
                        id="phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        value={value.phone}
                        onChange={(e) => update('phone', e.target.value)}
                        placeholder="01712345678"
                        className="h-11 w-full rounded-lg border border-stone-200 bg-stone-50 px-3 text-sm text-stone-900 placeholder:text-stone-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                    />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                        <label
                            htmlFor="area"
                            className="mb-1 block text-xs font-semibold text-stone-700"
                        >
                            Area
                        </label>
                        <input
                            id="area"
                            type="text"
                            autoComplete="address-level3"
                            value={value.area}
                            onChange={(e) => update('area', e.target.value)}
                            placeholder="Dhanmondi, Gulshan…"
                            className="h-11 w-full rounded-lg border border-stone-200 bg-stone-50 px-3 text-sm text-stone-900 placeholder:text-stone-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="street"
                            className="mb-1 block text-xs font-semibold text-stone-700"
                        >
                            House / Road
                        </label>
                        <input
                            id="street"
                            type="text"
                            autoComplete="street-address"
                            value={value.street}
                            onChange={(e) => update('street', e.target.value)}
                            placeholder="House 12, Road 5"
                            className="h-11 w-full rounded-lg border border-stone-200 bg-stone-50 px-3 text-sm text-stone-900 placeholder:text-stone-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                        />
                    </div>
                </div>

                <div>
                    <label
                        htmlFor="note"
                        className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-stone-700"
                    >
                        <StickyNote className="h-3.5 w-3.5 text-stone-400" />
                        Delivery note <span className="font-normal text-stone-400">(optional)</span>
                    </label>
                    <input
                        id="note"
                        type="text"
                        value={value.note}
                        onChange={(e) => update('note', e.target.value)}
                        placeholder="Floor, lift, landmark…"
                        className="h-11 w-full rounded-lg border border-stone-200 bg-stone-50 px-3 text-sm text-stone-900 placeholder:text-stone-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                    />
                </div>
            </div>
        </section>
    );
}