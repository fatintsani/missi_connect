<?php

namespace App\Http\Controllers;

use App\Models\Passkey;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class PasskeyController extends Controller
{
    public function registerOptions(Request $request): JsonResponse
    {
        $user = $request->user();
        $challenge = $this->base64UrlEncode(random_bytes(32));

        $request->session()->put('webauthn_register_challenge', $challenge);

        return response()->json([
            'challenge' => $challenge,
            'rp' => [
                'name' => config('app.name', 'MissiConnect'),
                'id' => $request->getHost(),
            ],
            'user' => [
                'id' => $this->base64UrlEncode((string) $user->id),
                'name' => $user->username ?: $user->email,
                'displayName' => $user->name,
            ],
            'pubKeyCredParams' => [
                ['type' => 'public-key', 'alg' => -7],
            ],
            'timeout' => 60000,
            'attestation' => 'none',
            'authenticatorSelection' => [
                'residentKey' => 'preferred',
                'userVerification' => 'preferred',
            ],
            'excludeCredentials' => $user->passkeys()->pluck('credential_id')->map(fn (string $id) => [
                'type' => 'public-key',
                'id' => $id,
            ])->values()->all(),
        ]);
    }

    public function register(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'id' => ['required', 'string'],
            'name' => ['nullable', 'string', 'max:120'],
            'clientDataJSON' => ['required', 'string'],
            'publicKey' => ['required', 'string'],
        ]);

        $expectedChallenge = $request->session()->pull('webauthn_register_challenge');
        if (! $expectedChallenge) {
            return response()->json(['message' => __('messages.passkey_challenge_expired')], 422);
        }

        $clientData = json_decode($this->base64UrlDecode($validated['clientDataJSON']), true);
        if (! is_array($clientData)
            || ($clientData['type'] ?? null) !== 'webauthn.create'
            || ! hash_equals($expectedChallenge, (string) ($clientData['challenge'] ?? ''))) {
            return response()->json(['message' => __('messages.passkey_invalid')], 422);
        }

        $passkey = $request->user()->passkeys()->create([
            'name' => $validated['name'] ?: 'Device Passkey',
            'credential_id' => $validated['id'],
            'public_key' => $validated['publicKey'],
            'sign_count' => 0,
            'last_used_at' => now(),
        ]);

        return response()->json([
            'message' => __('messages.passkey_registered'),
            'passkey' => [
                'id' => $passkey->id,
                'name' => $passkey->name,
            ],
        ]);
    }

    public function loginOptions(Request $request): JsonResponse
    {
        $challenge = $this->base64UrlEncode(random_bytes(32));
        $request->session()->put('webauthn_login_challenge', $challenge);

        $allowCredentials = [];
        $login = trim((string) $request->input('login', ''));
        if ($login !== '') {
            $user = User::query()
                ->where('email', $login)
                ->orWhere('username', $login)
                ->first();

            if ($user) {
                $allowCredentials = $user->passkeys()->pluck('credential_id')->map(fn (string $id) => [
                    'type' => 'public-key',
                    'id' => $id,
                ])->values()->all();
            }
        }

        return response()->json([
            'challenge' => $challenge,
            'rpId' => $request->getHost(),
            'timeout' => 60000,
            'userVerification' => 'preferred',
            'allowCredentials' => $allowCredentials,
        ]);
    }

    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'id' => ['required', 'string'],
            'clientDataJSON' => ['required', 'string'],
            'authenticatorData' => ['required', 'string'],
            'signature' => ['required', 'string'],
        ]);

        $expectedChallenge = $request->session()->pull('webauthn_login_challenge');
        if (! $expectedChallenge) {
            return response()->json(['message' => __('messages.passkey_challenge_expired')], 422);
        }

        $clientDataRaw = $this->base64UrlDecode($validated['clientDataJSON']);
        $clientData = json_decode($clientDataRaw, true);

        if (! is_array($clientData)
            || ($clientData['type'] ?? null) !== 'webauthn.get'
            || ! hash_equals($expectedChallenge, (string) ($clientData['challenge'] ?? ''))) {
            return response()->json(['message' => __('messages.passkey_invalid')], 422);
        }

        $passkey = Passkey::query()->with('user')->where('credential_id', $validated['id'])->first();
        if (! $passkey || ! $passkey->user) {
            return response()->json(['message' => __('messages.passkey_not_found')], 404);
        }

        $authDataRaw = $this->base64UrlDecode($validated['authenticatorData']);
        $signatureRaw = $this->base64UrlDecode($validated['signature']);
        $signedPayload = $authDataRaw.hash('sha256', $clientDataRaw, true);

        $publicKeyDer = $this->base64UrlDecode($passkey->public_key);
        $pem = "-----BEGIN PUBLIC KEY-----\n"
            .chunk_split(base64_encode($publicKeyDer), 64, "\n")
            ."-----END PUBLIC KEY-----\n";

        $verified = openssl_verify($signedPayload, $signatureRaw, $pem, OPENSSL_ALGO_SHA256);
        if ($verified !== 1) {
            return response()->json(['message' => __('messages.passkey_invalid')], 422);
        }

        $passkey->update([
            'sign_count' => $passkey->sign_count + 1,
            'last_used_at' => now(),
        ]);

        Auth::login($passkey->user, true);
        $request->session()->regenerate();

        $user = $passkey->user;
        $target = '/';
        if ($user->isAdmin()) {
            $target = '/admin';
        } elseif ($user->isTeacher() || $user->isParent()) {
            $target = '/tpq/portal';
        }

        return response()->json([
            'redirect' => $target,
        ]);
    }

    public function destroy(Request $request, Passkey $passkey): JsonResponse
    {
        abort_unless($passkey->user_id === $request->user()->id, 403);
        $passkey->delete();

        return response()->json(['message' => __('messages.passkey_deleted')]);
    }

    protected function base64UrlEncode(string $data): string
    {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }

    protected function base64UrlDecode(string $data): string
    {
        $remainder = strlen($data) % 4;
        if ($remainder) {
            $data .= str_repeat('=', 4 - $remainder);
        }

        return base64_decode(strtr($data, '-_', '+/')) ?: '';
    }
}
