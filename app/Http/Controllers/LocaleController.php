<?php

namespace App\Http\Controllers;

use App\Http\Middleware\SetLocale;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;

class LocaleController extends Controller
{
    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'locale' => ['required', 'in:'.implode(',', SetLocale::SUPPORTED)],
        ]);

        $locale = $validated['locale'];
        $request->session()->put('locale', $locale);
        App::setLocale($locale);

        return back()->withCookie(cookie('missi_locale', $locale, 60 * 24 * 365));
    }
}
