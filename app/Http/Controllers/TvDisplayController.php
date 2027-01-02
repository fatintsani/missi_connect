<?php

namespace App\Http\Controllers;

use App\Services\TvDisplayService;
use Illuminate\Http\JsonResponse;
use Inertia\Inertia;
use Inertia\Response;

class TvDisplayController extends Controller
{
    public function show(TvDisplayService $tvService): Response
    {
        return Inertia::render('Public/TvDisplay', $tvService->getDisplayPayload());
    }

    public function data(TvDisplayService $tvService): JsonResponse
    {
        return response()->json($tvService->getDisplayPayload());
    }
}
