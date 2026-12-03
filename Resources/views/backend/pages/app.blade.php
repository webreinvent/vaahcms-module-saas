@extends("vaahcms::backend.vaahtwo.layouts.backend")

@section('vaahcms_extend_backend_css')
    <!-- The canonical OpenVue stylesheet (with `.app-dark` dark mode) is already
         loaded by the shared vaahtwo backend layout head, and OpenVue theme
         styles are injected at runtime by the module's main.js. This links the
         module's own emitted CSS (e.g. the Topnav scoped styles). -->
    <link href="{{vh_module_assets_url("Saas", "build/index.css")}}" rel="stylesheet" media="screen">
@endsection


@section('vaahcms_extend_backend_js')


    @if(env('MODULE_SAAS_ENV') == 'develop')
        <script type="module" src="http://localhost:8368/main.js"></script>
    @else
        <script type="module" src="{{vh_module_assets_url("Saas", "build/index.js")}}"></script>
    @endif

@endsection

@section('content')

    <div class="primevue">
        <div id="appSaas">


        </div>
    </div>

@endsection
