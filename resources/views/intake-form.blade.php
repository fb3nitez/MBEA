<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Patient Intake Form</title>
    <link rel="stylesheet" href="{{ asset('css/loading-skeletons.css') }}?v={{ filemtime(public_path('css/loading-skeletons.css')) }}" />
    @vite(['resources/css/app.css', 'resources/js/intake-form.js'])
    <link rel="icon" type="image/png" href="{{ asset('assets/mbea_logo.png') }}" />
</head>

<body>
    <header class="flex items-center justify-between gap-3 px-5 py-4">
        <a href="/" class="flex items-center gap-3 no-underline">
            <img src="{{ asset('assets/mbea_logo.png') }}" alt="MB.EA" class="w-10 h-10 object-cover rounded-full" />
            <span class="font-bold text-base-content">MB.EA</span>
        </a>
        <a href="/" class="btn btn-ghost btn-sm gap-2" title="Return to the clinic home page" aria-label="Return to the clinic home page">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24"
                stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Home
        </a>
    </header>
    <div id="app" class="min-h-screen bg-base-200 text-base-content">
        <main class="mx-auto w-full max-w-5xl px-3 pb-10 pt-2 sm:px-5">
            <div class="card-body gap-6">
                <div class="text-center">
                    <h1 class="text-3xl font-bold">Patient Intake Form</h1>
                    <p class="mt-2 text-base-content/80">Please complete all sections before your consultation</p>
                </div>

                <!-- Messages -->
                <div id="error-messages" class="hidden">
                    <div class="alert alert-error">
                        <svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none"
                            viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <div>
                            <h3 class="font-bold">Please fix the following errors:</h3>
                            <ul id="error-list" class="list-disc list-inside"></ul>
                        </div>
                    </div>
                </div>

                <div id="success-message" class="hidden">
                    <div class="alert alert-success">
                        <svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none"
                            viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span id="success-text"></span>
                    </div>
                </div>

                <!-- Progress -->
                <section class="space-y-2">
                    <div class="flex justify-between text-sm text-base-content/80">
                        <p>Step <span id="step-label">1</span> of <span id="max-form-step">6</span></p>
                        <p class="text-right"><span id="percent-label">17%</span> Complete</p>
                    </div>
                    <progress id="progress-fill" class="progress w-full" value="17" max="100"></progress>
                </section>

                <!-- Form -->
                <form id="intake-form"
                    class="relative card bg-base-100 border border-base-content/10 shadow-lg py-5 px-4 space-y-5 sm:px-10">
                    @csrf

                    <button type="button" class="btn btn-ghost absolute top-5 right-5" title="Clear the form and start over" aria-label="Clear the form and start over"
                        onclick="start_over_dialog.showModal()">
                        <svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-4 w-4"
                            viewBox="0 0 640 640">
                            <path
                                d="M320 128C263.2 128 212.1 152.7 176.9 192L224 192C241.7 192 256 206.3 256 224C256 241.7 241.7 256 224 256L96 256C78.3 256 64 241.7 64 224L64 96C64 78.3 78.3 64 96 64C113.7 64 128 78.3 128 96L128 150.7C174.9 97.6 243.5 64 320 64C461.4 64 576 178.6 576 320C576 461.4 461.4 576 320 576C233 576 156.1 532.6 109.9 466.3C99.8 451.8 103.3 431.9 117.8 421.7C132.3 411.5 152.2 415.1 162.4 429.6C197.2 479.4 254.8 511.9 320 511.9C426 511.9 512 425.9 512 319.9C512 213.9 426 128 320 128z" />
                        </svg>
                    </button>

                    <div id="step-1" class="step-panel">
                        <x-forms.patient-information />
                    </div>

                    <div id="step-2" class="step-panel hidden">
                        <x-forms.medical-history class="mt-5" />
                    </div>

                    <div id="step-3" class="step-panel hidden">
                        <x-forms.psychiatric-history class="mt-5" />
                    </div>

                    <div id="step-4" class="step-panel hidden">
                        <x-forms.lifestyle-assessment class="mt-5" />
                    </div>

                    <div id="step-5" class="step-panel hidden">
                        <x-forms.spiritual-intake class="mt-5" />
                    </div>

                    <div id="step-6" class="step-panel hidden">
                        <x-forms.review-step class="mt-5" />
                    </div>

                    <x-forms.form-navigation />
                </form>

                <p class="pt-2 text-center text-sm text-base-content/60">Your information is confidential and protected
                    under medical privacy laws.</p>
            </div>
        </main>
    </div>

    <x-dialog.start-over-dialog />
    <x-dialog.intake-success-dialog />
    <x-dialog.intake-error-dialog />
    <x-loading />
</body>

</html>